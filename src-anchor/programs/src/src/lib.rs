use anchor_lang::prelude::*;

declare_id!("9Q6Cjj1ZfeJmf7Ec17Yq8NU3fNronYoVmvkrcGR1NtmD");

#[program]
pub mod src {
    use super::*;

    pub fn initialize_favorites(ctx: Context<InitializeFavorites>) -> Result<()> {
        let favorites = &mut ctx.accounts.favorites;
        favorites.owner = ctx.accounts.user.key();
        favorites.tokens = Vec::new();
        msg!("Favorites account initialized for user: {:?}", favorites.owner);
        Ok(())
    }

    pub fn add_favorite(ctx: Context<ModifyFavorites>, token_id: String, token_name: String) -> Result<()> {
        let favorites = &mut ctx.accounts.favorites;
        
        require!(
            favorites.owner == ctx.accounts.user.key(),
            ErrorCode::Unauthorized
        );

        require!(
            token_id.len() <= 50 && token_name.len() <= 50,
            ErrorCode::StringTooLong
        );

        if favorites.tokens.iter().any(|t| t.token_id == token_id) {
            return Err(ErrorCode::TokenAlreadyExists.into());
        }

        require!(
            favorites.tokens.len() < 20,
            ErrorCode::TooManyFavorites
        );

        favorites.tokens.push(FavoriteToken {
            token_id,
            token_name,
            added_at: Clock::get()?.unix_timestamp,
        });

        msg!("Added favorite token");
        Ok(())
    }

    pub fn remove_favorite(ctx: Context<ModifyFavorites>, token_id: String) -> Result<()> {
        let favorites = &mut ctx.accounts.favorites;
        
        require!(
            favorites.owner == ctx.accounts.user.key(),
            ErrorCode::Unauthorized
        );

        let initial_len = favorites.tokens.len();
        favorites.tokens.retain(|t| t.token_id != token_id);

        require!(
            favorites.tokens.len() < initial_len,
            ErrorCode::TokenNotFound
        );

        msg!("Removed favorite token");
        Ok(())
    }

    pub fn initialize_voting_state(ctx: Context<InitializeVotingState>) -> Result<()> {
        let voting_state = &mut ctx.accounts.voting_state;
        voting_state.current_day = get_current_day();
        voting_state.major_votes = Vec::new();
        voting_state.altcoin_votes = Vec::new();
        voting_state.stablecoin_votes = Vec::new();
        voting_state.solana_votes = Vec::new();
        msg!("Voting state initialized for day: {}", voting_state.current_day);
        Ok(())
    }

    pub fn initialize_user_reputation(ctx: Context<InitializeUserReputation>) -> Result<()> {
        let reputation = &mut ctx.accounts.reputation;
        reputation.owner = ctx.accounts.user.key();
        reputation.total_score = 0;
        reputation.correct_predictions = 0;
        reputation.total_votes = 0;
        msg!("User reputation initialized for: {:?}", reputation.owner);
        Ok(())
    }

    pub fn submit_vote(
        ctx: Context<SubmitVote>,
        category: VoteCategory,
        token_id: String,
        token_name: String,
    ) -> Result<()> {
        let voting_state = &mut ctx.accounts.voting_state;
        let user_vote = &mut ctx.accounts.user_vote;
        let reputation = &mut ctx.accounts.reputation;
        
        require!(
            token_id.len() <= 50 && token_name.len() <= 50,
            ErrorCode::StringTooLong
        );

        let current_day = get_current_day();
        
        // Check if user already voted in this category today
        if user_vote.last_vote_day == current_day {
            require!(
                !user_vote.voted_categories.contains(&category),
                ErrorCode::AlreadyVoted
            );
        } else {
            // New day, reset user votes
            user_vote.last_vote_day = current_day;
            user_vote.voted_categories.clear();
        }

        // Add vote to appropriate category
        let votes = match category {
            VoteCategory::Major => &mut voting_state.major_votes,
            VoteCategory::Altcoin => &mut voting_state.altcoin_votes,
            VoteCategory::Stablecoin => &mut voting_state.stablecoin_votes,
            VoteCategory::Solana => &mut voting_state.solana_votes,
        };

        // Find existing vote or create new
        if let Some(vote) = votes.iter_mut().find(|v| v.token_id == token_id) {
            vote.count += 1;
        } else {
            votes.push(TokenVote {
                token_id: token_id.clone(),
                token_name,
                count: 1,
            });
        }

        // Record user's vote
        user_vote.voted_categories.push(category);
        user_vote.votes.push(UserVoteRecord {
            category,
            token_id,
            day: current_day,
        });

        // Update reputation stats
        reputation.total_votes += 1;

        msg!("Vote submitted for category: {:?}", category);
        Ok(())
    }

    pub fn resolve_daily_votes(ctx: Context<ResolveVotes>) -> Result<()> {
        let voting_state = &mut ctx.accounts.voting_state;
        let current_day = get_current_day();

        require!(
            voting_state.current_day < current_day,
            ErrorCode::VotingStillActive
        );

        // Get winners from each category
        let major_winner = get_top_voted(&voting_state.major_votes);
        let altcoin_winner = get_top_voted(&voting_state.altcoin_votes);
        let stablecoin_winner = get_top_voted(&voting_state.stablecoin_votes);
        let solana_winner = get_top_voted(&voting_state.solana_votes);

        msg!("Daily votes resolved for day: {}", voting_state.current_day);
        msg!("Winners - Major: {:?}, Altcoin: {:?}, Stablecoin: {:?}, Solana: {:?}",
            major_winner, altcoin_winner, stablecoin_winner, solana_winner);

        // Reset for new day
        voting_state.current_day = current_day;
        voting_state.major_votes.clear();
        voting_state.altcoin_votes.clear();
        voting_state.stablecoin_votes.clear();
        voting_state.solana_votes.clear();

        Ok(())
    }

    pub fn claim_reputation(
        ctx: Context<ClaimReputation>,
        winning_token_ids: Vec<String>,
    ) -> Result<()> {
        let user_vote = &ctx.accounts.user_vote;
        let reputation = &mut ctx.accounts.reputation;
        
        let yesterday = get_current_day() - 1;
        
        // Count correct predictions from yesterday
        let mut points_earned = 0u32;
        for vote_record in &user_vote.votes {
            if vote_record.day == yesterday && winning_token_ids.contains(&vote_record.token_id) {
                points_earned += 10; // 10 points per correct prediction
            }
        }

        require!(points_earned > 0, ErrorCode::NoPointsToEarn);

        reputation.total_score += points_earned;
        reputation.correct_predictions += (points_earned / 10) as u32;

        msg!("Reputation claimed: {} points earned", points_earned);
        Ok(())
    }
}

fn get_current_day() -> i64 {
    Clock::get().unwrap().unix_timestamp / 86400
}

fn get_top_voted(votes: &[TokenVote]) -> Option<String> {
    votes.iter()
        .max_by_key(|v| v.count)
        .map(|v| v.token_id.clone())
}

#[derive(Accounts)]
pub struct InitializeFavorites<'info> {
    #[account(
        init,
        payer = user,
        space = 8 + Favorites::INIT_SPACE,
        seeds = [b"favorites", user.key().as_ref()],
        bump
    )]
    pub favorites: Account<'info, Favorites>,
    #[account(mut)]
    pub user: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ModifyFavorites<'info> {
    #[account(
        mut,
        seeds = [b"favorites", user.key().as_ref()],
        bump
    )]
    pub favorites: Account<'info, Favorites>,
    pub user: Signer<'info>,
}

#[derive(Accounts)]
pub struct InitializeVotingState<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + VotingState::INIT_SPACE,
        seeds = [b"voting_state"],
        bump
    )]
    pub voting_state: Account<'info, VotingState>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct InitializeUserReputation<'info> {
    #[account(
        init,
        payer = user,
        space = 8 + UserReputation::INIT_SPACE,
        seeds = [b"reputation", user.key().as_ref()],
        bump
    )]
    pub reputation: Account<'info, UserReputation>,
    #[account(mut)]
    pub user: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct SubmitVote<'info> {
    #[account(
        mut,
        seeds = [b"voting_state"],
        bump
    )]
    pub voting_state: Account<'info, VotingState>,
    #[account(
        init_if_needed,
        payer = user,
        space = 8 + UserVote::INIT_SPACE,
        seeds = [b"user_vote", user.key().as_ref()],
        bump
    )]
    pub user_vote: Account<'info, UserVote>,
    #[account(
        mut,
        seeds = [b"reputation", user.key().as_ref()],
        bump
    )]
    pub reputation: Account<'info, UserReputation>,
    #[account(mut)]
    pub user: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ResolveVotes<'info> {
    #[account(
        mut,
        seeds = [b"voting_state"],
        bump
    )]
    pub voting_state: Account<'info, VotingState>,
    pub authority: Signer<'info>,
}

#[derive(Accounts)]
pub struct ClaimReputation<'info> {
    #[account(
        seeds = [b"user_vote", user.key().as_ref()],
        bump
    )]
    pub user_vote: Account<'info, UserVote>,
    #[account(
        mut,
        seeds = [b"reputation", user.key().as_ref()],
        bump
    )]
    pub reputation: Account<'info, UserReputation>,
    pub user: Signer<'info>,
}

#[account]
#[derive(InitSpace)]
pub struct Favorites {
    pub owner: Pubkey,
    #[max_len(20)]
    pub tokens: Vec<FavoriteToken>,
}

#[account]
#[derive(InitSpace)]
pub struct VotingState {
    pub current_day: i64,
    #[max_len(50)]
    pub major_votes: Vec<TokenVote>,
    #[max_len(50)]
    pub altcoin_votes: Vec<TokenVote>,
    #[max_len(50)]
    pub stablecoin_votes: Vec<TokenVote>,
    #[max_len(50)]
    pub solana_votes: Vec<TokenVote>,
}

#[account]
#[derive(InitSpace)]
pub struct UserReputation {
    pub owner: Pubkey,
    pub total_score: u32,
    pub correct_predictions: u32,
    pub total_votes: u32,
}

#[account]
#[derive(InitSpace)]
pub struct UserVote {
    pub last_vote_day: i64,
    #[max_len(4)]
    pub voted_categories: Vec<VoteCategory>,
    #[max_len(100)]
    pub votes: Vec<UserVoteRecord>,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, InitSpace)]
pub struct FavoriteToken {
    #[max_len(50)]
    pub token_id: String,
    #[max_len(50)]
    pub token_name: String,
    pub added_at: i64,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, InitSpace)]
pub struct TokenVote {
    #[max_len(50)]
    pub token_id: String,
    #[max_len(50)]
    pub token_name: String,
    pub count: u32,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, InitSpace)]
pub struct UserVoteRecord {
    pub category: VoteCategory,
    #[max_len(50)]
    pub token_id: String,
    pub day: i64,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub enum VoteCategory {
    Major,
    Altcoin,
    Stablecoin,
    Solana,
}

#[error_code]
pub enum ErrorCode {
    #[msg("Unauthorized access")]
    Unauthorized,
    #[msg("Token already exists in favorites")]
    TokenAlreadyExists,
    #[msg("Token not found in favorites")]
    TokenNotFound,
    #[msg("Too many favorites (max 20)")]
    TooManyFavorites,
    #[msg("String too long (max 50 characters)")]
    StringTooLong,
    #[msg("Already voted in this category today")]
    AlreadyVoted,
    #[msg("Voting is still active for current day")]
    VotingStillActive,
    #[msg("No reputation points to earn")]
    NoPointsToEarn,
}
