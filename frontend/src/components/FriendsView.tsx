import React, { useCallback, useEffect, useState } from 'react';
import {
  IconBlitz,
  IconBullet,
  IconFriendsDual,
  IconPlayTriangle,
  IconKeyRoom,
  IconRapid,
  IconSwordsChallenge,
} from './ChessIcons';
import {
  GAME_VARIANTS,
  GameVariant,
  ODDS_PRESETS,
  OddsPreset,
  generateVariantStartFen,
} from '../utils/chessVariants';

export interface FriendItem {
  key: string;
  tg_id: number;
  username: string;
  name: string;
  photo_url: string;
  elo: number;
  last_seen?: string;
}

interface FriendsViewProps {
  tgUserId: number;
  tgUserName: string;
  roomId: string;
  opponentJoined: boolean;
  copiedNotice: boolean;
  selectedTimeLabel: string;
  onInviteLink: () => void;
  onJoinCode: (code: string) => void;
  onOpenRoomBoard: () => void;
  onChallengeFriend: (
    friend: FriendItem,
    colorChoice: 'w' | 'b' | 'random',
    timeId: string,
    variant: GameVariant,
    startFen: string
  ) => void;
  onShowToast: (msg: string) => void;
}

const QUICK_TIMES = [
  { id: '1+0', label: '1 min', group: 'bullet' },
  { id: '3+2', label: '3 + 2', group: 'blitz' },
  { id: '5+0', label: '5 min', group: 'blitz' },
  { id: '10+0', label: '10 min', group: 'rapid' },
];

export const FriendsView: React.FC<FriendsViewProps> = ({
  tgUserId,
  tgUserName,
  roomId,
  opponentJoined,
  copiedNotice,
  selectedTimeLabel,
  onInviteLink,
  onJoinCode,
  onOpenRoomBoard,
  onChallengeFriend,
  onShowToast,
}) => {
  const [friends, setFriends] = useState<FriendItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [usernameInput, setUsernameInput] = useState<string>('');
  const [adding, setAdding] = useState<boolean>(false);
  const [joinCode, setJoinCode] = useState<string>('');
  const [showJoinBox, setShowJoinBox] = useState<boolean>(false);
  const [brokenImgs, setBrokenImgs] = useState<Record<string, boolean>>({});

  // Play a Friend modal state (Chess.com style: Time + Type + Color)
  const [challengeTarget, setChallengeTarget] = useState<FriendItem | null>(null);
  const [challengeTimeId, setChallengeTimeId] = useState<string>('5+0');
  const [challengeColor, setChallengeColor] = useState<'w' | 'b' | 'random'>('random');
  const [challengeVariant, setChallengeVariant] = useState<GameVariant>('standard');
  const [challengeOdds, setChallengeOdds] = useState<OddsPreset>('knight_b1');

  const fetchFriends = useCallback(async () => {
    if (!tgUserId) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`/api/friends?tg_id=${tgUserId}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.friends)) {
          setFriends(data.friends);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [tgUserId]);

  useEffect(() => {
    fetchFriends();
  }, [fetchFriends]);

  const handleAddByUsername = async () => {
    const cleaned = usernameInput.trim().replace(/^@+/, '');
    if (cleaned.length < 2) {
      onShowToast('Telegram @username kiriting');
      return;
    }
    if (!tgUserId) {
      onShowToast('Telegram orqali kirilganda ishlaydi');
      return;
    }
    setAdding(true);
    try {
      const res = await fetch('/api/friends/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tg_id: tgUserId,
          username: cleaned,
          sender_name: tgUserName,
        }),
      });
      const data = await res.json();
      if (data.ok && data.friend) {
        setUsernameInput('');
        onShowToast(`@${cleaned} do‘stlarga qo‘shildi!`);
        fetchFriends();
      } else {
        onShowToast(data.error || 'Qo‘shib bo‘lmadi');
      }
    } catch {
      onShowToast('Server bilan aloqa xatosi');
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveFriend = async (key: string) => {
    if (!tgUserId) return;
    try {
      await fetch('/api/friends/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tg_id: tgUserId, key }),
      });
      setFriends((prev) => prev.filter((f) => f.key !== key));
      onShowToast('Do‘stlar ro‘yxatidan o‘chirildi');
    } catch {
      // ignore
    }
  };

  const activeVariantMeta =
    GAME_VARIANTS.find((v) => v.id === challengeVariant) || GAME_VARIANTS[0];

  return (
    <div className="setup-screen fr-screen">
      {/* Top Action Buttons (Chess.com Friends Style) */}
      <div className="fr-actions-stack">
        <button className="fr-action-row cc-dark-card" onClick={onInviteLink}>
          <IconFriendsDual size={24} />
          <span>
            {copiedNotice
              ? 'Havola nusxalandi!'
              : 'Telegram orqali taklif yuborish'}
          </span>
        </button>

        <button
          className="fr-action-row cc-dark-card"
          onClick={() => setShowJoinBox((v) => !v)}
        >
          <IconKeyRoom size={22} />
          <span>Xona kodi bilan ulanish ({roomId})</span>
        </button>
      </div>

      {showJoinBox && (
        <div className="card glass-panel" style={{ padding: 12 }}>
          <div className="room-code-box" style={{ marginBottom: 8 }}>
            <div>
              <small className="room-code-label">Sizning xonangiz</small>
              <div className="room-code-val">{roomId}</div>
            </div>
            <span className={`room-status-pill ${opponentJoined ? 'online' : ''}`}>
              {opponentJoined ? 'Ulandi' : 'Kutilmoqda'}
            </span>
          </div>
          <div className="join-row" style={{ marginBottom: 8 }}>
            <input
              type="text"
              className="glass-input"
              placeholder="Do‘stingiz yuborgan kod..."
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
            />
            <button
              className="btn-join-code"
              onClick={() => onJoinCode(joinCode)}
            >
              Kirish
            </button>
          </div>
          <button className="btn-primary big-green" onClick={onOpenRoomBoard}>
            Taxtani ochish ({selectedTimeLabel})
          </button>
        </div>
      )}

      {/* Add Friend by Telegram @username */}
      <div className="fr-search-wrap cc-dark-card">
        <span className="fr-at-sign">@</span>
        <input
          type="text"
          className="fr-search-input"
          placeholder="Telegram username bilan qo‘shish..."
          value={usernameInput}
          onChange={(e) => setUsernameInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleAddByUsername();
          }}
        />
        <button
          className="fr-add-btn"
          onClick={handleAddByUsername}
          disabled={adding || !usernameInput.trim()}
        >
          {adding ? '...' : '+ Qo‘shish'}
        </button>
      </div>

      {/* Friends List Section */}
      <div className="cc-section-block">
        <div className="cc-section-header">
          <h3>
            Do‘stlar <span className="cc-count-chip">{friends.length}</span>
          </h3>
        </div>

        {loading ? (
          <div className="fr-empty cc-dark-card">Yuklanmoqda...</div>
        ) : friends.length === 0 ? (
          <div className="fr-empty cc-dark-card">
            <img src="/learn/pawn-3d.png" alt="" className="fr-empty-pawn" />
            <strong>Hali do‘stlar yo‘q</strong>
            <small>
              Yuqoridan do‘stingizning Telegram @username’ini kiriting yoki O‘yinlar tarixidan qo‘shing.
            </small>
          </div>
        ) : (
          <div className="fr-list">
            {friends.map((fr) => {
              const showImg = fr.photo_url && !brokenImgs[fr.key];
              return (
                <div key={fr.key} className="fr-row cc-dark-card">
                  <div className="fr-avatar-box">
                    {showImg ? (
                      <img
                        src={fr.photo_url}
                        alt={fr.name}
                        className="fr-avatar-img"
                        onError={() =>
                          setBrokenImgs((prev) => ({ ...prev, [fr.key]: true }))
                        }
                      />
                    ) : (
                      <img
                        src="/learn/pawn-3d.png"
                        alt=""
                        className="fr-avatar-fallback"
                      />
                    )}
                  </div>

                  <div className="fr-info">
                    <div className="fr-name">{fr.name}</div>
                    <div className="fr-sub">
                      {fr.username ? `@${fr.username}` : 'Telegram o‘yinchi'} •{' '}
                      <span className="fr-elo-txt">{fr.elo} ELO</span>
                    </div>
                  </div>

                  <div className="fr-row-actions">
                    <button
                      className="fr-challenge-btn"
                      onClick={() => setChallengeTarget(fr)}
                      title="O‘yinga chorlash"
                    >
                      <IconSwordsChallenge size={24} />
                    </button>
                    <button
                      className="fr-del-btn"
                      onClick={() => handleRemoveFriend(fr.key)}
                      title="O‘chirish"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Play a Friend Challenge Modal (Chess.com style: Time + Standard / Chess960 / Balanced Odds + Color) */}
      {challengeTarget && (
        <div
          className="modal-backdrop"
          onClick={() => setChallengeTarget(null)}
        >
          <div
            className="result-modal glass-panel fr-challenge-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="modal-heading">Do‘st bilan o‘ynash</h3>

            <div className="fr-vs-row">
              <div className="fr-avatar-box sm">
                {challengeTarget.photo_url && !brokenImgs[challengeTarget.key] ? (
                  <img
                    src={challengeTarget.photo_url}
                    alt=""
                    className="fr-avatar-img"
                  />
                ) : (
                  <img
                    src="/learn/pawn-3d.png"
                    alt=""
                    className="fr-avatar-fallback"
                  />
                )}
              </div>
              <div className="fr-vs-text">
                <span>vs</span>
                <strong>{challengeTarget.name}</strong>
              </div>
            </div>

            {/* Game Type Selector: Standard / Chess960 / Balanced Odds */}
            <div className="fr-section-label">O‘yin turi (Type)</div>
            <div className="fr-variant-list">
              {GAME_VARIANTS.map((v) => (
                <button
                  key={v.id}
                  className={`fr-variant-btn ${
                    challengeVariant === v.id ? 'active' : ''
                  }`}
                  onClick={() => setChallengeVariant(v.id)}
                >
                  <span className="fr-variant-badge">{v.badge}</span>
                  <span className="fr-variant-name">{v.name}</span>
                </button>
              ))}
            </div>
            <div className="fr-variant-desc">{activeVariantMeta.desc}</div>

            {challengeVariant === 'odds' && (
              <div className="fr-odds-grid">
                {ODDS_PRESETS.map((o) => (
                  <button
                    key={o.id}
                    className={`fr-odds-chip ${
                      challengeOdds === o.id ? 'active' : ''
                    }`}
                    onClick={() => setChallengeOdds(o.id)}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            )}

            {/* Time Control */}
            <div className="fr-section-label" style={{ marginTop: 10 }}>
              Vaqt (Time)
            </div>
            <div className="fr-time-grid">
              {QUICK_TIMES.map((t) => (
                <button
                  key={t.id}
                  className={`fr-time-chip ${challengeTimeId === t.id ? 'active' : ''}`}
                  onClick={() => setChallengeTimeId(t.id)}
                >
                  {t.group === 'bullet' ? (
                    <IconBullet size={18} />
                  ) : t.group === 'blitz' ? (
                    <IconBlitz size={18} />
                  ) : (
                    <IconRapid size={18} />
                  )}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            {/* Color Choice */}
            <div className="color-pick-row" style={{ marginTop: 10 }}>
              <span>Rang:</span>
              <div className="color-icon-btns">
                <button
                  className={challengeColor === 'w' ? 'active' : ''}
                  onClick={() => setChallengeColor('w')}
                >
                  ♔ Oq
                </button>
                <button
                  className={challengeColor === 'random' ? 'active' : ''}
                  onClick={() => setChallengeColor('random')}
                >
                  ? Tasodifiy
                </button>
                <button
                  className={challengeColor === 'b' ? 'active' : ''}
                  onClick={() => setChallengeColor('b')}
                >
                  ♚ Qora
                </button>
              </div>
            </div>

            <button
              className="btn-primary big-green cc-play-cta"
              style={{ marginTop: 14 }}
              onClick={() => {
                const target = challengeTarget;
                const startFen = generateVariantStartFen(
                  challengeVariant,
                  challengeOdds
                );
                setChallengeTarget(null);
                onChallengeFriend(
                  target,
                  challengeColor,
                  challengeTimeId,
                  challengeVariant,
                  startFen
                );
              }}
            >
              <IconPlayTriangle size={16} />
              <span>O‘ynash</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

