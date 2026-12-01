import { useGameStore } from '../store/gameStore'
import type { Language } from '../game/types'

const english = {
  'Ban công gốc': 'Original balcony',
  'Làng ven hồ': 'Lakeside village',
  'Đồi trà trong sương': 'Misty tea hills',
  'Phố đèn lồng': 'Lantern river',
  'Hải đăng đón gió': 'Seabreeze lighthouse',
  'Cảnh ban công': 'Balcony scenes',
  'Chọn cảnh để xem thử': 'Choose a scene to preview',
  'Xem thử {0}': 'Preview {0}',
  'Xem ban đêm': 'Night preview',
  'Đang dùng': 'In use',
  'Mua một lần và dùng ngay.': 'Buy once and equip now.',
  'Đổi miễn phí giữa các cảnh đã mua.': 'Switch between owned scenes for free.',
  'Mua và dùng': 'Buy and equip',
  'Dùng cảnh này': 'Equip scene',
  'Đã chọn cảnh {0}.': '{0} equipped.',
  'Về ban công': 'Back to balcony',
  'Đã treo đủ ba đèn.': 'All three lanterns are in place.',
  'Xem trước vị trí đèn trên ban công':
    'Preview of lantern positions on the balcony',
  'Mở khóa': 'Unlock',
  'Mở khóa {0}, {1} vàng': 'Unlock {0} for {1} gold',
  'Mở một lần. Sau đó mua hạt với giá {0} vàng.':
    'Unlock once. Then buy seeds for {0} gold each.',
  'Cần thêm {0} vàng': '{0} more gold needed',
  'Loài cây này đã mở khóa.': 'This plant is already unlocked.',
  'Đã mở khóa {0}. Giờ bạn có thể mua hạt.':
    '{0} unlocked. You can buy its seeds now.',
  'Đã treo đèn.': 'Lantern placed.',
  'Móc này đã có đèn.': 'This hook already has a lantern.',
  'Trang trí': 'Decorations',
  'Chọn đồ trang trí': 'Choose a decoration',
  'Đèn hoa chuông': 'Bellflower lantern',
  'Đèn treo': 'Hanging lantern',
  'Rèm cửa': 'Window curtains',
  'Rèm vải xanh lá': 'Sage linen curtains',
  'Xem trước rèm ở cửa sổ trái': 'Preview the curtains on the left window',
  'Cửa sổ trái': 'Left window',
  'Hiện rèm xem trước': 'Show curtains in preview',
  'Đang lắp': 'Installed',
  'Đã cất': 'Stored',
  'Mua một lần, lắp hoặc tháo tùy thích.':
    'Buy once, then hang or remove them whenever you like.',
  'Bạn có thể lắp hoặc tháo rèm miễn phí.':
    'You can hang or remove your curtains for free.',
  'Mua và lắp rèm': 'Buy and hang curtains',
  'Lắp rèm': 'Hang curtains',
  'Tháo rèm': 'Remove curtains',
  'Đã mua và lắp rèm.': 'Curtains bought and hung.',
  'Đã lắp rèm.': 'Curtains hung.',
  'Đã tháo và cất rèm.': 'Curtains removed and stored.',
  'Bạn đã sở hữu rèm này.': 'You already own these curtains.',
  'Bạn chưa sở hữu rèm này.': 'You don’t own these curtains yet.',
  'Móc trái': 'Left hook',
  'Móc giữa': 'Middle hook',
  'Móc phải': 'Right hook',
  'Chọn móc treo': 'Choose a hook',
  'Mua và treo đèn': 'Buy and hang lantern',
  'Ban công với 3 chậu đặt và {0} chậu treo':
    'Balcony with three floor pots and {0} hanging pots',
  'Chậu treo trái': 'Left hanging pot',
  'Chậu treo phải': 'Right hanging pot',
  'Đã mở {0}/3 chậu treo': '{0}/3 hanging pots unlocked',
  'Cài đặt': 'Settings',
  'Hộp thư': 'Mailbox',
  'Ghé chơi': 'Visit',
  'Ghé chơi nhà {0}': 'Visit {0}',
  'Về nhà': 'Go home',
  'Chỉ xem': 'View only',
  'Ban công của {0}': '{0}’s balcony',
  'Đang mở ban công bạn bè…': 'Opening your friend’s balcony…',
  'Chưa thể kết nối với ban công này.': 'Could not connect to this balcony.',
  'Chuyến ghé thăm này không còn khả dụng.':
    'This garden visit is no longer available.',
  'Vườn bạn chưa đồng bộ. Hãy thử lại sau khi bạn ấy mở game.':
    'This garden hasn’t synced yet. Try again after your friend opens the game.',
  'Thông báo': 'Notifications',
  'Thông báo, {0} mục đến': 'Notifications, {0} incoming items',
  'Tặng cây': 'Gift a plant',
  'Tặng cây cho {0}': 'Gift a plant to {0}',
  'Chọn cây trưởng thành': 'Select a fully grown plant',
  'Chọn cây trong chậu': 'Select a potted plant',
  'Bạn chưa có cây trưởng thành trong chậu để tặng.':
    'You have no fully grown potted plants to give.',
  'Gửi cây': 'Send plant',
  'Cây sẽ rời chậu của bạn khi gửi thành công.':
    'The plant leaves your pot once the gift is sent.',
  'Đã tặng {0} cho {1}.': 'Sent {0} to {1}.',
  'Quà từ bạn bè': 'Gifts from friends',
  'Từ {0} · Trưởng thành': 'From {0} · Fully grown',
  'Thu hoạch vào Túi đồ': 'Harvest to inventory',
  'Chọn chậu trống phù hợp': 'Select an eligible empty pot',
  'Trồng lại': 'Replant',
  'Chưa có chậu trống phù hợp.': 'There is no eligible empty pot.',
  'Đã thu hoạch {0} vào Túi đồ.': 'Harvested {0} to your inventory.',
  'Đã trồng lại {0} trưởng thành.': 'Replanted a fully grown {0}.',
  'Có giao dịch quà đang chờ hoàn tất.':
    'A gift transfer is waiting to finish.',
  'Thử lại giao dịch': 'Retry transfer',
  'Đã hoàn tất giao dịch quà.': 'Gift transfer completed.',
  'Cây, chậu hoặc lượt tặng này đã thay đổi. Hãy làm mới Hộp thư.':
    'The plant, pot, or gift has changed. Refresh your mailbox.',
  'Hãy mở lại phiên người chơi đã bắt đầu giao dịch quà.':
    'Open the player session that started this gift transfer.',
  'Chưa thể ghi giao dịch quà vào vườn. Hãy thử lại.':
    'The gift transfer could not be saved. Try again.',
  'Chậu đang chờ giao dịch quà. Mở Hộp thư để thử lại.':
    'This pot is reserved for a gift. Open your mailbox to retry.',
  'Hoàn tất giao dịch quà trong Hộp thư trước khi chơi lại.':
    'Finish the pending gift in your mailbox before starting over.',
  'Danh sách bạn bè': 'Friends list',
  'Xóa bạn': 'Remove friend',
  'Xóa bạn {0}': 'Remove friend {0}',
  'Xác nhận xóa': 'Confirm removal',
  'Bạn và {0} sẽ bị xóa khỏi danh sách bạn bè của nhau.':
    'You and {0} will be removed from each other’s friends lists.',
  'Đã xóa bạn {0}.': 'Removed friend {0}.',
  'ID của bạn': 'Your ID',
  'Gửi mã này để bạn bè tìm thấy bạn.':
    'Share this code so friends can find you.',
  'Sao chép ID': 'Copy ID',
  'Đã sao chép': 'Copied',
  'Hãy chọn và sao chép ID ở trên.': 'Select and copy the ID above.',
  'Tìm bạn theo ID': 'Find a player by ID',
  'Tìm bạn': 'Find friends',
  'Ví dụ: 4F82A09C1D6B': 'e.g. 4F82A09C1D6B',
  'Đang tìm…': 'Searching…',
  Tìm: 'Find',
  'Tìm thấy người chơi {0}.': 'Found player {0}.',
  'Đây là ID của bạn.': 'This is your ID.',
  'Không tìm thấy người chơi có ID này.': 'No player has this ID.',
  'Người chơi này đã gửi lời mời cho bạn.':
    'This player has sent you an invite.',
  'Đã gửi lời mời.': 'Invite sent.',
  'Hai bạn đã là bạn bè.': 'You are already friends.',
  'Gửi lời mời': 'Send invite',
  'Lời mời đến': 'Incoming invites',
  'Chưa có lời mời đến.': 'No incoming invites yet.',
  'Lời mời kết bạn và quà tặng sẽ xuất hiện ở đây.':
    'Friend invites and plant gifts will appear here.',
  'Xem lời mời': 'View invite',
  'Lời mời đã gửi': 'Sent invites',
  'Chờ phản hồi': 'Awaiting reply',
  'Bạn bè': 'Friends',
  'Chưa có bạn bè.': 'No friends yet.',
  'Dùng ID của bạn bè để gửi lời mời.': 'Use a friend’s ID to send an invite.',
  'Làm mới': 'Refresh',
  'Đã làm mới Hộp thư.': 'Mailbox refreshed.',
  'Thử lại': 'Try again',
  'Chấp nhận': 'Accept',
  'Từ chối': 'Decline',
  'Chấp nhận lời mời của {0}': 'Accept invite from {0}',
  'Từ chối lời mời của {0}': 'Decline invite from {0}',
  'Đang mở Hộp thư…': 'Opening your mailbox…',
  'Máy chủ kết bạn chưa được cấu hình.':
    'The friends server has not been configured.',
  'Nhập ID gồm 12 ký tự từ 0–9 và A–F.':
    'Enter a 12-character ID using 0–9 and A–F.',
  'Chưa thể đồng bộ Hộp thư. Hãy thử lại.':
    'The mailbox could not sync. Try again.',
  'Chơi lại từ đầu': 'Start over',
  'Chơi lại từ đầu?': 'Start over?',
  'Toàn bộ cây, vàng, vật phẩm và trang trí sẽ bị xóa. Các cài đặt sẽ trở về mặc định.':
    'All plants, gold, items, and decorations will be cleared. Settings will return to their defaults.',
  'Thao tác này không thể hoàn tác.': 'This action cannot be undone.',
  Hủy: 'Cancel',
  'Xóa toàn bộ dữ liệu': 'Erase all data',
  'Không thể lưu vườn mới. Tiến độ hiện tại vẫn được giữ. Bạn có thể thử lại.':
    'The new garden could not be saved. Your progress is still intact. You can try again.',
  'Đã bắt đầu vườn mới.': 'A new garden is ready.',
  'Âm thanh': 'Audio',
  'Nhạc nền': 'Background music',
  'Hiệu ứng âm thanh': 'Sound effects',
  'Âm lượng được lưu ngay khi chỉnh.':
    'Volume changes save as you adjust them.',
  'Đang tắt tiếng. Dùng nút loa trên thanh điều khiển để bật lại.':
    'Audio is muted. Use the speaker button to unmute.',
  'Ngôn ngữ': 'Language',
  'Độ phân giải': 'Resolution',
  'Tự động': 'Auto',
  'Áp dụng và lưu ngay cho Full. Ban công co vừa màn hình khi cần.':
    'Applies and saves immediately in Full. The balcony scales down to fit your screen.',
  'Chu kỳ ngày đêm': 'Day-night cycle',
  'Bình minh và hoàng hôn kéo dài 30 giây mỗi lần.':
    'Dawn and dusk each last 30 seconds.',
  'Ban công sẽ luôn hiển thị ban ngày.':
    'The balcony will always show daylight.',
  'Ngày (phút)': 'Day (minutes)',
  'Đêm (phút)': 'Night (minutes)',
  'Lưu cài đặt': 'Save settings',
  Đóng: 'Close',
  'Mở rộng': 'Expand',
  'Thu gọn': 'Compact',
  'Túi đồ': 'Inventory',
  'Điều khiển bản Full': 'Full view controls',
  'Tắt tiếng': 'Mute',
  Thoát: 'Exit',
  'Cửa hàng': 'Shop',
  Xẻng: 'Shovel',
  'Bình tưới': 'Watering can',
  'Dụng cụ': 'Tools',
  'Chạm chậu để tưới cây.': 'Tap a pot to water its plant.',
  'Chạm chậu để thu hoạch hoặc nhổ cây.':
    'Tap a pot to harvest or uproot its plant.',
  'Giao dịch': 'Trade',
  Mua: 'Buy',
  'Bán cây': 'Sell plants',
  'Danh mục mua': 'Buy categories',
  'Hạt giống': 'Seeds',
  'Kiểu chậu': 'Pots',
  'Chậu đặt': 'Floor pot',
  'Có sẵn 3 chậu trên ban công.': 'Your balcony starts with three floor pots.',
  'Chậu treo': 'Hanging pot',
  'Mở thêm một vị trí trồng phía trên ban công.':
    'Adds a planting spot above the balcony.',
  'Đã sở hữu': 'Owned',
  'Hoa cúc vàng nhỏ xinh, dễ trồng.':
    'A little yellow daisy that’s easy to grow.',
  'Gieo ở chậu treo. Dây rũ xuống khi trưởng thành.':
    'Plant in a hanging pot. The vines trail when fully grown.',
  'Mua chậu treo để mở hạt giống.': 'Buy a hanging pot to unlock these seeds.',
  'Đang khóa': 'Locked',
  'Chưa có hoa để bán.': 'No plants to sell yet.',
  'Trong túi': 'In inventory',
  'Số lượng': 'Quantity',
  'Giá:': 'Price:',
  'Chưa có hạt giống. Ghé cửa hàng nhé.': 'No seeds yet. Visit the shop.',
  'Hoa đã thu hoạch': 'Harvested plants',
  'Dùng xẻng thu hoạch khi cây trưởng thành.':
    'Use the shovel to harvest fully grown plants.',
  'Ban công với ba chậu cây': 'Balcony with three plant pots',
  'Ban công với ba chậu đặt và một chậu treo':
    'Balcony with three floor pots and a hanging pot',
  'Dây leo rũ · có thể thu hoạch': 'Trailing vines · ready to harvest',
  'Trưởng thành': 'Fully grown',
  'Đang lớn · đã tưới': 'Growing · watered',
  'Đang lớn': 'Growing',
  'Chạm để gieo': 'Tap to plant',
  'Chọn hạt để gieo': 'Choose a seed to plant',
  'Nhổ cây non?': 'Uproot this young plant?',
  'Giữ cây': 'Keep plant',
  'Nhổ cây': 'Uproot',
  'Nút Thoát': 'Exit button',
  'Đã mở chậu treo trên ban công.': 'Hanging pot unlocked.',
  'Bạn đã có chậu treo.': 'You already own the hanging pot.',
  'Chậu treo chưa mở.': 'The hanging pot is locked.',
  'Loài cây này đang khóa.': 'This plant is locked.',
  'Trầu bà lá tim cần được gieo ở chậu treo.':
    'Heartleaf pothos needs a hanging pot.',
  'Chưa đủ vàng.': 'Not enough gold.',
  'Chưa có hoa này trong túi.': 'You don’t have any of this plant to sell.',
  'Chậu đang trống, chưa có gì để tưới.':
    'This pot is empty. There’s nothing to water.',
  'Chậu đang trống.': 'This pot is empty.',
  'Cây đang lớn. Bạn có thể tưới để cây lớn nhanh hơn.':
    'Your plant is growing. Water it to speed up growth.',
  'Cây đã trưởng thành, không cần tưới nữa.':
    'This plant is fully grown and needs no more water.',
  'Cây đã trưởng thành. Dùng xẻng để thu hoạch.':
    'This plant is fully grown. Use the shovel to harvest it.',
  'Chậu đã thay đổi. Chạm lại để tiếp tục.':
    'The pot has changed. Tap again to continue.',
  'Cúc Rosie': 'Rosie Daisy',
  'Chuỗi ngọc': 'String of pearls',
  'Dây trái tim': 'String of hearts',
  'Hoa giấy': 'Bougainvillea',
  'Dây chuông tím': 'Purple bell vine',
  'Dây leo cần được gieo ở chậu treo.': 'Trailing vines need a hanging pot.',
  'Trầu bà lá tim': 'Heartleaf Pothos',
  'Oải hương': 'Lavender',
  'Sen đá': 'Echeveria',
  'Dâu tây': 'Strawberry',
  'Dương xỉ': 'Fern',
  '{0} vàng': '{0} gold',
  'Mua chậu treo, {0} vàng': 'Buy hanging pot, {0} gold',
  'Hạt {0}': '{0} seeds',
  'Mua hạt {0}': 'Buy {0} seeds',
  'Bán {0}': 'Sell {0}',
  '{0} (hạt)': '{0} (seed)',
  'Chậu {0}': 'Pot {0}',
  'Đã mua hạt {0}': 'Bought {0} seeds',
  'Đã bán {0} · +{1} vàng': 'Sold {0} · +{1} gold',
  'Đã gieo hạt {0}': 'Planted {0}',
  'Đã tưới cây · lớn nhanh hơn {0}%': 'Watered · grows {0}% faster',
  'Đã thu hoạch {0}': 'Harvested {0}',
  'Đã trả 1 hạt {0} vào Túi đồ.': 'Returned one {0} seed to your inventory.',
  'Chậu sẽ trống và bạn sẽ nhận lại 1 hạt {0} trong Túi đồ.':
    'The pot will be empty and one {0} seed will return to your inventory.',
} as const

export type Translate = (
  message: keyof typeof english,
  ...values: (string | number)[]
) => string
export function translator(language: Language): Translate {
  return (message, ...values) =>
    (language === 'en' ? english[message] : message).replace(
      /\{(\d+)\}/g,
      (_, index: string) => String(values[Number(index)]),
    )
}

const translations = { vi: translator('vi'), en: translator('en') }
export function useTranslation() {
  return useGameStore((state) => translations[state.save.language])
}
