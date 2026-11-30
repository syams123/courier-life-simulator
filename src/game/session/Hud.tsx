import { useStore } from 'zustand'
import { missionText, reward } from '../delivery/mission'
import { bounds, customer, distance, houses, roads } from '../world/layout'
import { interactionLabel, target } from './session'
import type { Session } from './session'

const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })

export function Hud({ session, onPause, inactive }: { session: Session; onPause: () => void; inactive: boolean }) {
  const { profile, frame, notice } = useStore(session.state)
  const destination = target(profile, frame)
  const [x, z] = frame.position
  const label = interactionLabel(profile, frame)
  const complete = profile.stage === 'complete'

  return (
    <div className="game-hud" inert={inactive}>
      <div className="map-panel">
        <svg className="map" viewBox={`${bounds.left} ${bounds.north} ${bounds.right - bounds.left} ${bounds.south - bounds.north}`}
          role="img" aria-label="Minimap Graha Kenanga">
          <rect x={bounds.left} y={bounds.north} width={bounds.right - bounds.left} height={bounds.south - bounds.north} fill="#35443b" />
          {roads.map((road) => <rect key={road.x + ':' + road.z} x={road.x - road.width / 2} y={road.z - road.depth / 2}
            width={road.width} height={road.depth} fill="#787d77" />)}
          <rect x="-6.25" y="-7" width="11" height="8" fill="#9a896d" />
          {houses.map((house) => <rect key={house.x + ':' + house.z} x={house.x - 3.15} y={house.z - 2.6}
            width="6.3" height="5.2" fill="#7d6656" />)}
          <circle cx={customer[0]} cy={customer[1]} r="0.8" fill="#939ed2" />
          {destination && <circle cx={destination[0]} cy={destination[1]} r="1.45" fill="#ff9e19" stroke="#2c2c26" strokeWidth="0.3" />}
          <circle data-testid="map-player" cx={x} cy={z} r="0.95" fill="#fff" stroke="#151715" strokeWidth="0.32" />
        </svg>
        <span>Pelanggan <strong>{Math.round(distance(frame.position, customer))} m</strong></span>
      </div>
      <div className="hud-top-right">
        <div className="stats-panel">
          <strong aria-label="Saldo">{rupiah.format(profile.money)}</strong>
          <span>{profile.parcel === 'player' || profile.parcel === 'vehicle' ? 1 : 0} paket · {profile.xp} XP</span>
        </div>
        <button type="button" className="pause-button" onClick={onPause} aria-label="Jeda"><span className="pause-icon" aria-hidden="true" /></button>
      </div>
      <div className="mission-panel" data-complete={complete}>
        <div className="mission-name">Pengiriman pertama</div>
        <p role="status">{missionText[profile.stage]}</p>
        {complete ? (
          <div className="mission-reward" aria-label="Imbalan pengiriman">
            <span>+{rupiah.format(reward.money)}</span><span>+{reward.xp} XP</span>
          </div>
        ) : (
          <>
            <p className="interact-prompt" aria-label="Aksi terdekat" data-testid="interact-prompt">
              <kbd>E</kbd> {notice || label}
            </p>
            <p className="keyboard-help">{frame.riding ? 'W gas · S rem · A/D belok · C kamera' : 'WASD gerak · Shift lari · Seret mouse untuk kamera'}</p>
          </>
        )}
      </div>
      {frame.riding && (
        <div className="vehicle-panel" aria-label="Panel motor">
          <span><strong aria-label="Kecepatan">{Math.round(frame.speed * 3.6)}</strong> km/j</span>
          <label>BBM <meter min="0" max="100" value={frame.bike.fuel} /> <span>{Math.round(frame.bike.fuel)}%</span></label>
        </div>
      )}
    </div>
  )
}
