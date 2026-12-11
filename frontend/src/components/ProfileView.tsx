import React, { useEffect, useState } from 'react';
import {
  SavedGameRecord,
  computeStats,
} from '../utils/gameHistory';
import { UserHomeProfile } from '../utils/userProfile';
import { PuzzleProfile } from '../utils/puzzleStorage';
import {
  IconBlitz,
  IconBullet,
  IconChessBot,
  IconDiamondBlue,
  IconFriendsDual,
  IconPuzzleOrange,
  IconRapid,
  IconStarReview,
  IconStreakFlame,
  IconPaletteTheme,
  IconTrophyGold,
} from './ChessIcons';
import { FriendItem } from './FriendsView';

interface ProfileViewProps {
  tgUserId: number;
  tgUserName: string;
  tgUsername: string;
  userPhotoUrl: string;
  homeProfile: UserHomeProfile;
  puzzleProfile: PuzzleProfile;
  savedGames: SavedGameRecord[];
  onOpenFriends: () => void;
  onOpenThemes: () => void;
  onOpenPuzzles: () => void;
  onOpenBotSetup: (timeId?: string) => void;
  onReviewGame: (rec: SavedGameRecord) => void;
  onDeleteGame: (id: string) => void;
  onClearHistory: () => void;
  onAddFriendFromHistory: (name: string) => void;
}

function getTimeCategory(timeLabel: string): 'bullet' | 'blitz' | 'rapid' {
  const lower = (timeLabel || '').toLowerCase();
  if (lower.startsWith('1 ') || lower.startsWith('1+') || lower.startsWith('2+')) {
    return 'bullet';
  }
  if (lower.startsWith('10') || lower.startsWith('15') || lower.startsWith('30')) {
    return 'rapid';
  }
  return 'blitz';
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  tgUserId,
  tgUserName,
  tgUsername,
  userPhotoUrl,
  homeProfile,
  puzzleProfile,
  savedGames,
  onOpenFriends,
  onOpenThemes,
  onOpenPuzzles,
  onOpenBotSetup,
  onReviewGame,
  onDeleteGame,
  onClearHistory,
  onAddFriendFromHistory,
}) => {
  const [friends, setFriends] = useState<FriendItem[]>([]);
  const [showAllGames, setShowAllGames] = useState<boolean>(false);
  const [avatarBroken, setAvatarBroken] = useState<boolean>(false);
  const [brokenFriendImgs, setBrokenFriendImgs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!tgUserId) return;
    fetch(`/api/friends?tg_id=${tgUserId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.friends)) {
          setFriends(data.friends);
        }
      })
      .catch(() => {});
  }, [tgUserId]);

  const stats = computeStats(savedGames);
  const visibleGames = showAllGames ? savedGames : savedGames.slice(0, 5);

  const leagueName =
    puzzleProfile.elo >= 1800
      ? 'Master'
      : puzzleProfile.elo >= 1400
      ? 'Oltin'
      : puzzleProfile.elo >= 1000
      ? 'Kristall'
      : 'Bronza';

  return (
    <div className="prof-screen">
      {/* 1. CHESS.COM PROFILE HEADER WITH CHESS PIECES BANNER */}
      <div className="prof-hero-card">
        <div className="prof-banner">
          <div className="prof-banner-pieces">
            <span>♟</span>
            <span>♟</span>
            <span>♟</span>
            <span>♟</span>
            <span>♟</span>
            <span>♜</span>
            <span>♛</span>
            <span>♚</span>
            <span>♝</span>
            <span>♞</span>
          </div>
        </div>

        <div className="prof-identity-row">
          <div className="prof-avatar-lg">
            {userPhotoUrl && !avatarBroken ? (
              <img
                src={userPhotoUrl}
                alt={tgUserName}
                className="prof-avatar-img"
                onError={() => setAvatarBroken(true)}
              />
            ) : (
              <img
                src="/learn/pawn-3d.png"
                alt=""
                className="prof-avatar-fallback"
              />
            )}
            <span className="prof-online-dot" />
          </div>

          <div className="prof-name-block">
            <div className="prof-username">
              {tgUserName} <span className="prof-flag">🇺🇿</span>
            </div>
            <div className="prof-handle">
              {tgUsername ? `@${tgUsername}` : 'Chess.uz o‘yinchisi'}
            </div>
          </div>
        </div>

        {/* Joined / Friends / Games Meta Row */}
        <div className="prof-meta-grid">
          <div className="prof-meta-cell">
            <strong>{stats.total}</strong>
            <span>Partiyalar</span>
          </div>
          <div className="prof-meta-cell" onClick={onOpenFriends}>
            <strong>{friends.length}</strong>
            <span>Do‘stlar</span>
          </div>
          <div className="prof-meta-cell">
            <strong>{stats.winRate}%</strong>
            <span>G‘alaba</span>
          </div>
        </div>

        {/* Add Friends & Themes CTA Row */}
        <div className="prof-cta-row">
          <button className="prof-add-friends-btn" onClick={onOpenFriends}>
            <IconFriendsDual size={20} />
            <span>Do‘st qo‘shish</span>
          </button>
          <button className="prof-themes-btn" onClick={onOpenThemes}>
            <IconPaletteTheme size={20} />
            <span>Mavzular</span>
          </button>
        </div>

        {/* 3 Highlight Badges (Streak / Crystal Puzzles / League) */}
        <div className="prof-badges-3">
          <div className="prof-badge-tile warm">
            <IconStreakFlame size={28} />
            <strong>{homeProfile.dailyStreak} kun</strong>
          </div>
          <div className="prof-badge-tile crystal" onClick={onOpenPuzzles}>
            <IconDiamondBlue size={26} />
            <strong>{puzzleProfile.elo}</strong>
          </div>
          <div className="prof-badge-tile bronze">
            <IconTrophyGold size={26} />
            <strong>{leagueName}</strong>
          </div>
        </div>
      </div>

      {/* 2. RATINGS SECTION */}
      <div className="cc-section-block">
        <div className="cc-section-header">
          <h3>Reytinglar</h3>
        </div>
        <div className="cc-ratings-scroll">
          <button
            className="cc-rating-tile cc-dark-card"
            onClick={() => onOpenBotSetup('1+0')}
          >
            <IconBullet size={34} />
            <div className="cc-rating-val">
              {homeProfile.ratings.bullet.games > 0
                ? homeProfile.ratings.bullet.elo
                : '—'}
            </div>
            <div className="cc-rating-label">Bullet</div>
          </button>

          <button
            className="cc-rating-tile cc-dark-card"
            onClick={() => onOpenBotSetup('10+0')}
          >
            <IconRapid size={34} />
            <div className="cc-rating-val">
              {homeProfile.ratings.rapid.games > 0
                ? homeProfile.ratings.rapid.elo
                : '—'}
            </div>
            <div className="cc-rating-label">Rapid</div>
          </button>

          <button
            className="cc-rating-tile cc-dark-card"
            onClick={() => onOpenBotSetup('5+0')}
          >
            <IconBlitz size={34} />
            <div className="cc-rating-val">
              {homeProfile.ratings.blitz.games > 0
                ? homeProfile.ratings.blitz.elo
                : '—'}
            </div>
            <div className="cc-rating-label">Blitz</div>
          </button>

          <button
            className="cc-rating-tile cc-dark-card"
            onClick={onOpenPuzzles}
          >
            <IconPuzzleOrange size={34} />
            <div className="cc-rating-val">{puzzleProfile.elo}</div>
            <div className="cc-rating-label">Puzzles</div>
          </button>
        </div>
      </div>

      {/* 3. GAME HISTORY (EXACT CHESS.COM 1000072063.jpg DESIGN) */}
      <div className="cc-section-block">
        <div className="cc-section-header">
          <h3>
            O‘yinlar tarixi <span className="cc-count-chip">{savedGames.length}</span>
          </h3>
          {savedGames.length > 0 ? (
            <button className="cc-view-all" onClick={onClearHistory}>
              Tozalash
            </button>
          ) : (
            <span className="cc-view-all">Tahlil</span>
          )}
        </div>

        {savedGames.length === 0 ? (
          <div className="fr-empty cc-dark-card">
            <img src="/learn/pawn-3d.png" alt="" className="fr-empty-pawn" />
            <strong>Hali o‘yinlar yo‘q</strong>
            <small>Bot, Murabbiy yoki Do‘stingiz bilan partiya o‘ynang — bu yerda saqlanadi.</small>
          </div>
        ) : (
          <div className="prof-gh-list">
            {visibleGames.map((rec) => {
              const cat = getTimeCategory(rec.timeLabel);
              return (
                <div key={rec.id} className="prof-gh-row">
                  <div className="prof-gh-time-ico">
                    {cat === 'bullet' ? (
                      <IconBullet size={22} />
                    ) : cat === 'rapid' ? (
                      <IconRapid size={22} />
                    ) : (
                      <IconBlitz size={22} />
                    )}
                  </div>

                  <div
                    className="prof-gh-avatar"
                    onClick={() => onReviewGame(rec)}
                  >
                    {rec.mode === 'bot' ? (
                      <IconChessBot size={26} />
                    ) : (
                      <img
                        src="/learn/pawn-3d.png"
                        alt=""
                        className="prof-gh-pawn"
                      />
                    )}
                  </div>

                  <div
                    className="prof-gh-info"
                    onClick={() => onReviewGame(rec)}
                  >
                    <div className="prof-gh-opp">{rec.opponentName}</div>
                    <div className="prof-gh-sub">
                      {rec.reason} • {rec.movesCount} yurish
                    </div>
                  </div>

                  {/* Chess.com Result Square (+ / - / =) */}
                  <div className={`prof-res-sq ${rec.outcome}`}>
                    {rec.outcome === 'win'
                      ? '+'
                      : rec.outcome === 'loss'
                      ? '−'
                      : '='}
                  </div>

                  {/* Quick Add Friend if friend game */}
                  {rec.mode === 'friend' && (
                    <button
                      className="prof-add-fr-mini"
                      onClick={() => onAddFriendFromHistory(rec.opponentName)}
                      title="Do‘stlarga qo‘shish"
                    >
                      +
                    </button>
                  )}

                  {/* Chess.com Bright Green Star Review Button */}
                  <button
                    className="prof-star-btn"
                    onClick={() => onReviewGame(rec)}
                    title="Game Review (Tahlil)"
                  >
                    <IconStarReview size={20} />
                  </button>

                  <button
                    className="prof-del-mini"
                    onClick={() => onDeleteGame(rec.id)}
                    title="O‘chirish"
                  >
                    ✕
                  </button>
                </div>
              );
            })}

            {savedGames.length > 5 && (
              <button
                className="prof-view-all-games-btn"
                onClick={() => setShowAllGames((v) => !v)}
              >
                {showAllGames
                  ? 'Yig‘ish'
                  : `Barcha o‘yinlarni ko‘rish (${savedGames.length})`}
              </button>
            )}
          </div>
        )}
      </div>

      {/* 4. FRIENDS CAROUSEL AT BOTTOM OF PROFILE */}
      <div className="cc-section-block">
        <div className="cc-section-header">
          <h3>
            Do‘stlar <span className="cc-count-chip">{friends.length}</span>
          </h3>
          <button className="cc-view-all" onClick={onOpenFriends}>
            Barchasi ›
          </button>
        </div>

        <div className="cc-friends-scroll">
          {friends.map((fr) => {
            const showImg = fr.photo_url && !brokenFriendImgs[fr.key];
            return (
              <button
                key={fr.key}
                className="cc-friend-card cc-dark-card"
                onClick={onOpenFriends}
              >
                <div className="prof-fr-card-avatar">
                  {showImg ? (
                    <img
                      src={fr.photo_url}
                      alt={fr.name}
                      className="fr-avatar-img"
                      onError={() =>
                        setBrokenFriendImgs((prev) => ({ ...prev, [fr.key]: true }))
                      }
                    />
                  ) : (
                    <img
                      src="/learn/pawn-3d.png"
                      alt=""
                      className="cc-friend-piece"
                    />
                  )}
                </div>
                <div className="cc-friend-name">{fr.name}</div>
                <div className="cc-friend-status">{fr.elo} ELO</div>
                <span className="cc-challenge-pill">O‘ynash</span>
              </button>
            );
          })}

          <button
            className="cc-friend-card invite cc-dark-card"
            onClick={onOpenFriends}
          >
            <div className="cc-friend-avatar invite">
              <IconFriendsDual size={28} />
            </div>
            <div className="cc-friend-name">Do‘st qo‘shish</div>
            <div className="cc-friend-status">@username</div>
            <span className="cc-challenge-pill">Qo‘shish</span>
          </button>
        </div>
      </div>
    </div>
  );
};

