import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { useDashboard } from '../../store/dashboard'
import { FlowerIcon } from '../../art/FlowerIcon'
import { Inventory, categories, type Category } from '../inventory/Inventory'
import { GardenDialog } from '../GardenDialog'
import { Art, box, Glyph } from './Art'

type Tab = 'bag' | 'mail' | 'friends'
const tabs = [
  ['bag', 'inventory/inventory_tab', 'Túi đồ'],
  ['mail', 'mail/mail_tab', 'Thư'],
  ['friends', 'friend/button_friend', 'Bạn bè'],
] as const

function ScrollList({ children }: { children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null)
  function slide(e: PointerEvent<HTMLDivElement>) {
    const list = viewport.current
    if (!list || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    const rect = e.currentTarget.getBoundingClientRect()
    const fraction = ((e.clientY - rect.top) / rect.height - 0.12) / 0.84
    list.scrollTop =
      (list.scrollHeight - list.clientHeight) *
      Math.max(0, Math.min(1, fraction))
  }
  const [progress, setProgress] = useState(0)
  return (
    <>
      <div
        ref={viewport}
        className="list-window"
        style={box(1530, 250, 313, 337)}
        onScroll={(e) => {
          const list = e.currentTarget
          setProgress(
            list.scrollTop / Math.max(1, list.scrollHeight - list.clientHeight),
          )
        }}
      >
        {children}
      </div>
      <div
        className="scroll-track"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          slide(e)
        }}
        onPointerMove={slide}
        style={box(1861, 167, 27, 439)}
      >
        <Art
          file="hud/scroll_bar"
          style={{ transform: 'translateY(' + progress * 84 + '%)' }}
        />
      </div>
    </>
  )
}

function Actions({
  onClose,
  onAccept,
}: {
  onClose: () => void
  onAccept?: () => void
}) {
  return (
    <div className="dialog-actions">
      <button className="dialog-close" aria-label="Đóng" onClick={onClose}>
        <Glyph name="close" />
      </button>
      {onAccept && (
        <button
          className="trade-button"
          aria-label="Xác nhận"
          onClick={onAccept}
        >
          <Glyph name="check" />
        </button>
      )}
    </div>
  )
}

function Mail() {
  const { letters, read, clear } = useDashboard()
  const [confirm, setConfirm] = useState(false)
  return (
    <>
      <button
        style={box(1593, 187, 93, 52)}
        aria-label="Đọc tất cả"
        disabled={!letters.some((l) => !l.read)}
        onClick={() => read()}
      >
        <Art file="mail/button_readall" />
      </button>
      <button
        style={box(1719, 187, 56, 52)}
        aria-label="Xóa tất cả thư"
        disabled={!letters.length}
        onClick={() => setConfirm(true)}
      >
        <Art file="mail/button_delete" />
      </button>
      <ScrollList>
        {letters.map((letter, index) => (
          <button
            className="mail-row"
            key={index}
            aria-pressed={letter.read}
            onClick={() => read(letter)}
          >
            {letter.kind === 'friend' ? (
              <>
                <Glyph name="friends" />
                <strong>{letter.name}</strong>
              </>
            ) : (
              <>
                <Art
                  file={
                    letter.kind === 'harvested'
                      ? 'hud/shovel'
                      : letter.kind === 'sold'
                        ? 'hud/gold'
                        : 'hud/shop_copy'
                  }
                />
                <FlowerIcon id={letter.plantId} />
              </>
            )}
            <time>
              {new Date(letter.at).toLocaleTimeString('vi-VN', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </time>
          </button>
        ))}
      </ScrollList>
      {confirm && (
        <GardenDialog
          title="Xóa tất cả thư"
          iconOnly
          onClose={() => setConfirm(false)}
        >
          <Art file="mail/button_delete" />
          <Actions
            onClose={() => setConfirm(false)}
            onAccept={() => {
              clear()
              setConfirm(false)
            }}
          />
        </GardenDialog>
      )}
    </>
  )
}

function Friends({ visit }: { visit: (name: string) => void }) {
  const { friends, add, remove } = useDashboard()
  const [query, setQuery] = useState('')
  const [result, setResult] = useState('')
  const [popup, setPopup] = useState<{ name: string; gift: boolean } | null>(
    null,
  )
  const close = () => setPopup(null)
  const filtered = friends.filter((name) =>
    name.toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <>
      <form
        className="friend-search"
        style={box(1530, 187, 313, 52)}
        onSubmit={(e) => {
          e.preventDefault()
          setResult(query.trim())
        }}
      >
        <input
          aria-label="Tìm bạn"
          placeholder="Tìm bạn theo tên"
          value={query}
          maxLength={18}
          onChange={(e) => {
            setQuery(e.target.value)
            setResult('')
          }}
        />
        <button aria-label="Tìm kiếm">
          <Glyph name="search" />
        </button>
      </form>
      <ScrollList>
        {result &&
          !filtered.some((f) => f.toLowerCase() === result.toLowerCase()) && (
            <div className="friend-row">
              <Art file="hud/frame_avatar" />
              <strong>{result}</strong>
              <button
                aria-label="Thêm bạn"
                onClick={() => {
                  add(result)
                  setQuery('')
                  setResult('')
                }}
              >
                <Glyph name="add" />
              </button>
            </div>
          )}
        {filtered.map((name) => (
          <div className="friend-row" key={name}>
            <Art file="hud/frame_avatar" />
            <strong>{name}</strong>
            <button aria-label={'Ghé chơi ' + name} onClick={() => visit(name)}>
              <Art file="friend/button_visit" />
            </button>
            <button
              aria-label={'Tặng quà ' + name}
              onClick={() => setPopup({ name, gift: true })}
            >
              <Art file="friend/button_gift" />
            </button>
            <button
              aria-label={'Xóa bạn ' + name}
              onClick={() => setPopup({ name, gift: false })}
            >
              <Glyph name="close" />
            </button>
          </div>
        ))}
      </ScrollList>
      {popup && (
        <GardenDialog
          title={popup.gift ? 'Tặng quà' : 'Xóa bạn'}
          iconOnly
          className="social-dialog"
          onClose={close}
        >
          <Art
            file={popup.gift ? 'friend/button_gift' : 'mail/button_delete'}
          />
          <strong>{popup.name}</strong>
          <Actions
            onClose={close}
            onAccept={
              popup.gift
                ? undefined
                : () => {
                    remove(popup.name)
                    close()
                  }
            }
          />
        </GardenDialog>
      )}
    </>
  )
}

export function Organizer({ visit }: { visit: (name: string) => void }) {
  const [tab, setTab] = useState<Tab>('bag')
  const [category, setCategory] = useState<Category>('seed')
  const unread = useDashboard((s) => s.letters.some((l) => !l.read))
  return (
    <section aria-label="Túi đồ, thư và bạn bè">
      <Art file="hud/panel_large" style={box(1492, 160, 376, 452)} />
      {tabs.map(([key, file, label], i) => (
        <button
          key={key}
          className="bookmark"
          style={box(key === tab ? 1440 : 1445, 175 + 146 * i, 70, 139)}
          aria-label={label}
          aria-pressed={key === tab}
          onClick={() => setTab(key)}
        >
          <Art file={file} />
          <Glyph name={key} />
          {key === 'mail' && unread && <i />}
        </button>
      ))}
      {tab === 'bag' && (
        <>
          {categories.map((id, i) => (
            <button
              key={id}
              className="category"
              style={box([1526, 1630, 1739][i]!, 187, 93, 52)}
              aria-label={['Cây trồng', 'Chậu', 'Trang trí'][i]}
              aria-pressed={category === id}
              onClick={() => setCategory(id)}
            >
              <Art file={'inventory/button_' + id} />
            </button>
          ))}
          <ScrollList key={category}>
            <Inventory category={category} />
          </ScrollList>
        </>
      )}
      {tab === 'mail' && <Mail />}
      {tab === 'friends' && <Friends visit={visit} />}
    </section>
  )
}
