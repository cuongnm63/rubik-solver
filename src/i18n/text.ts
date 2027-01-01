import type { SolveError } from '../cube/solution'
import type { Face } from '../cube/cube'
import type { ColorName } from '../detect/colors'
import type { QuarterTurn } from '../playback/turns'

export type CameraProblem = 'insecure' | 'blocked' | 'missing' | 'busy' | 'stopped'

export type Text = {
  sides: Record<Face, string>
  colors: Record<ColorName, string>
  turns: Record<QuarterTurn, string>
  back: string
  cancel: string
  cubeSize: string
  capture: {
    title: (side: string) => string
    instructions: Record<Face, string>
    adjust: string
    upload: string
    takePhoto: string
    retake: (side: string) => string
    zoom: string
    usePhoto: string
    notAnImage: string
    tryAgain: string
    camera: Record<CameraProblem, string>
    unreadable: (reason: string) => string
  }
  review: {
    title: string
    help: string
    sticker: (side: string, number: number, color: string) => string
    photoOf: (side: string) => string
    retakeSide: string
    solve: string
    solving: string
    counts: (tooMany: string[], missing: string[]) => string
    problems: Record<Exclude<SolveError, 'color-count'>, string>
    failed: (reason: string) => string
  }
  playback: {
    progress: string
    hold: string
    holdHelp: string
    total: (turns: number) => string
    step: (step: number, turns: number) => string
    again: string
    showMe: string
    done: string
    start: string
    solved: string
    solvedHelp: string
    alreadySolved: string
    newCube: string
  }
}

export const en: Text = {
  sides: { U: 'Top', R: 'Right', F: 'Front', D: 'Bottom', L: 'Left', B: 'Back' },
  colors: {
    white: 'white',
    yellow: 'yellow',
    red: 'red',
    orange: 'orange',
    green: 'green',
    blue: 'blue',
  },
  turns: {
    U: 'Turn the top to the left',
    "U'": 'Turn the top to the right',
    D: 'Turn the bottom to the right',
    "D'": 'Turn the bottom to the left',
    R: 'Turn the right side up',
    "R'": 'Turn the right side down',
    L: 'Turn the left side down',
    "L'": 'Turn the left side up',
    F: 'Turn the front clockwise',
    "F'": 'Turn the front counterclockwise',
    B: 'Turn the back counterclockwise',
    "B'": 'Turn the back clockwise',
  },
  back: 'Back',
  cancel: 'Cancel',
  cubeSize: 'Cube size',
  capture: {
    title: (side) => side,
    instructions: {
      F: 'Point any side at the camera. Keep the same grip for all six photos.',
      R: 'Turn the whole cube left, so its right side faces the camera.',
      B: 'Turn the whole cube left again.',
      L: 'Turn the whole cube left one more time.',
      U: 'Tip the cube forward, so its top faces the camera.',
      D: 'Tip the cube back twice, so its bottom faces the camera.',
    },
    adjust: 'Drag and pinch the photo until the cube fills the grid.',
    upload: 'Upload',
    takePhoto: 'Take photo',
    retake: (side) => `Retake ${side}`,
    zoom: 'Zoom',
    usePhoto: 'Use photo',
    notAnImage: 'This file could not be opened as an image. Choose another one.',
    tryAgain: 'Try again',
    camera: {
      insecure: 'The camera needs a secure (HTTPS) connection. Upload photos instead.',
      blocked:
        'Camera access is blocked. Allow it in your browser settings, or upload photos instead.',
      missing: 'No camera found. Upload photos instead.',
      busy: 'The camera could not start. Close other apps that use it, or upload photos instead.',
      stopped: 'The camera stopped.',
    },
    unreadable: (reason) => `The photos could not be read (${reason}). Retake one to try again.`,
  },
  review: {
    title: 'Check colors',
    help: 'Something wrong? Tap the sticker, then its real color.',
    sticker: (side, number, color) => `${side} sticker ${number}, ${color}`,
    photoOf: (side) => `Your photo: ${side}`,
    retakeSide: 'Retake side',
    solve: 'Solve',
    solving: 'Solving…',
    counts: (tooMany, missing) =>
      `Too many ${tooMany.join(' and ')}. Not enough ${missing.join(' and ')}.`,
    problems: {
      'repeated-center': 'Two sides have the same color in the middle. Each needs its own color.',
      'impossible-piece': 'No real cube has these colors. Look for two that are swapped.',
      'twisted-corner': 'One corner is twisted. Check its colors, then the cube itself.',
      'flipped-edge': 'One edge is flipped. Check the colors, then the cube itself.',
      'swapped-pieces': 'Two pieces have traded places. Check the colors, then the cube itself.',
    },
    failed: (reason) => `The solver failed (${reason}).`,
  },
  playback: {
    progress: 'Progress',
    hold: 'Hold your cube like this',
    holdHelp: 'Same colors in front, on top and on the right.',
    total: (turns) => `${turns} turns`,
    step: (step, turns) => `${step} of ${turns}`,
    again: 'The same turn one more time.',
    showMe: 'Show me',
    done: 'Done',
    start: 'Start',
    solved: 'You did it! 🎉',
    solvedHelp: 'Every side is one color.',
    alreadySolved: 'This cube is already solved.',
    newCube: 'New cube',
  },
}

export const vi: Text = {
  sides: {
    U: 'Trên',
    R: 'Phải',
    F: 'Trước',
    D: 'Dưới',
    L: 'Trái',
    B: 'Sau',
  },
  colors: {
    white: 'trắng',
    yellow: 'vàng',
    red: 'đỏ',
    orange: 'cam',
    green: 'xanh lá',
    blue: 'xanh dương',
  },
  turns: {
    U: 'Xoay mặt trên sang trái',
    "U'": 'Xoay mặt trên sang phải',
    D: 'Xoay mặt dưới sang phải',
    "D'": 'Xoay mặt dưới sang trái',
    R: 'Xoay bên phải lên trên',
    "R'": 'Xoay bên phải xuống dưới',
    L: 'Xoay bên trái xuống dưới',
    "L'": 'Xoay bên trái lên trên',
    F: 'Vặn mặt trước sang phải',
    "F'": 'Vặn mặt trước sang trái',
    B: 'Vặn mặt sau sang trái',
    "B'": 'Vặn mặt sau sang phải',
  },
  back: 'Quay lại',
  cancel: 'Hủy',
  cubeSize: 'Loại khối',
  capture: {
    title: (side) => `Mặt ${side.toLowerCase()}`,
    instructions: {
      F: 'Đưa một mặt bất kỳ vào khung. Giữ nguyên cách cầm khi chụp cả 6 mặt.',
      R: 'Xoay cả khối sang trái để mặt bên phải hướng vào máy.',
      B: 'Xoay cả khối sang trái lần nữa.',
      L: 'Xoay cả khối sang trái thêm một lần nữa.',
      U: 'Ngả khối về phía máy để thấy mặt trên.',
      D: 'Ngả ngược lại hai lần để thấy mặt dưới.',
    },
    adjust: 'Kéo và phóng to ảnh để khối rubik vừa khít khung.',
    upload: 'Tải ảnh',
    takePhoto: 'Chụp ảnh',
    retake: (side) => `Chụp lại mặt ${side.toLowerCase()}`,
    zoom: 'Phóng to',
    usePhoto: 'Dùng ảnh này',
    notAnImage: 'Không mở được ảnh này. Hãy chọn ảnh khác.',
    tryAgain: 'Thử lại',
    camera: {
      insecure: 'Camera chỉ chạy trên kết nối bảo mật (HTTPS). Bạn có thể tải ảnh lên.',
      blocked: 'Camera đang bị chặn. Hãy cho phép trong cài đặt trình duyệt, hoặc tải ảnh lên.',
      missing: 'Không tìm thấy camera. Bạn có thể tải ảnh lên.',
      busy: 'Không mở được camera. Hãy tắt ứng dụng khác đang dùng camera, hoặc tải ảnh lên.',
      stopped: 'Camera đã dừng.',
    },
    unreadable: (reason) => `Không đọc được ảnh (${reason}). Hãy chụp lại một mặt để thử lại.`,
  },
  review: {
    title: 'Kiểm tra màu',
    help: 'Có ô sai màu? Chạm vào ô đó rồi chọn màu đúng.',
    sticker: (side, number, color) => `Mặt ${side.toLowerCase()}, ô ${number}, màu ${color}`,
    photoOf: (side) => `Ảnh bạn chụp: mặt ${side.toLowerCase()}`,
    retakeSide: 'Chụp lại',
    solve: 'Giải',
    solving: 'Đang giải…',
    counts: (tooMany, missing) =>
      `Thừa màu ${tooMany.join(' và ')}. Thiếu màu ${missing.join(' và ')}.`,
    problems: {
      'repeated-center': 'Có hai mặt trùng màu ở ô giữa. Ô giữa mỗi mặt phải là một màu khác nhau.',
      'impossible-piece': 'Không có khối rubik nào có màu như vậy. Hãy tìm hai ô bị đổi màu.',
      'twisted-corner': 'Có một góc bị vặn. Hãy xem lại màu ở góc đó, rồi xem khối thật.',
      'flipped-edge': 'Có một cạnh bị lật. Hãy xem lại màu, rồi xem khối thật.',
      'swapped-pieces': 'Có hai mảnh bị đổi chỗ. Hãy xem lại màu, rồi xem khối thật.',
    },
    failed: (reason) => `Không giải được (${reason}).`,
  },
  playback: {
    progress: 'Tiến độ',
    hold: 'Cầm khối giống như hình',
    holdHelp: 'So mặt trước, mặt trên và bên phải cho giống màu.',
    total: (turns) => `${turns} lần xoay`,
    step: (step, turns) => `Bước ${step}/${turns}`,
    again: 'Làm giống vậy thêm một lần nữa.',
    showMe: 'Xem mẫu',
    done: 'Xong',
    start: 'Bắt đầu',
    solved: 'Giỏi quá! 🎉',
    solvedHelp: 'Mỗi mặt đã cùng một màu.',
    alreadySolved: 'Khối này đã giải xong rồi.',
    newCube: 'Giải khối khác',
  },
}
