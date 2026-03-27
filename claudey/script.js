const SIZE = 15;
let boardState = []; // 0 = empty, 1 = black, 2 = white
let currentPlayer = 1; // 1 = black, 2 = white
let isGameOver = false;

const boardElement = document.getElementById('board');
const turnIndicator = document.getElementById('turn-indicator');
const statusText = document.getElementById('status-text');
const restartBtn = document.getElementById('restart-btn');
const modalRestartBtn = document.getElementById('modal-restart-btn');
const winModal = document.getElementById('win-modal');
const winMessage = document.getElementById('win-message');

// Standard Gomoku star points (tengen, etc.)
const starPoints = [
    [3, 3], [3, 11], [7, 7], [11, 3], [11, 11]
];

function initGame() {
    boardState = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
    currentPlayer = 1;
    isGameOver = false;
    updateStatusBoard();
    createBoardElements();
    hideModal();
}

function createBoardElements() {
    boardElement.innerHTML = '';
    boardElement.dataset.turn = currentPlayer;
    
    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = r;
            cell.dataset.col = c;
            
            // Add star point background if matches
            if (starPoints.some(pt => pt[0] === r && pt[1] === c)) {
                cell.classList.add('star-point');
            }
            
            cell.addEventListener('click', () => handleCellClick(r, c));
            boardElement.appendChild(cell);
        }
    }
}

function handleCellClick(r, c) {
    if (isGameOver || boardState[r][c] !== 0) return;
    
    // Set state
    boardState[r][c] = currentPlayer;
    renderPiece(r, c, currentPlayer);
    
    // Check win logic
    const winPieces = checkWin(r, c, currentPlayer);
    if (winPieces) {
        handleWin(winPieces, currentPlayer);
    } else {
        // Change turn and continue
        currentPlayer = currentPlayer === 1 ? 2 : 1;
        updateStatusBoard();
    }
}

function renderPiece(r, c, player) {
    // Find the rendered cell
    const index = r * SIZE + c;
    const cell = boardElement.children[index];
    
    const piece = document.createElement('div');
    piece.className = `piece ${player === 1 ? 'black' : 'white'}`;
    cell.appendChild(piece);
}

function updateStatusBoard() {
    if (currentPlayer === 1) {
        turnIndicator.className = 'turn-indicator black-turn';
        statusText.textContent = '現在輪到：黑子';
        boardElement.dataset.turn = '1';
    } else {
        turnIndicator.className = 'turn-indicator white-turn';
        statusText.textContent = '現在輪到：白子';
        boardElement.dataset.turn = '2';
    }
}

function handleWin(winPieces, player) {
    isGameOver = true;
    
    // Highlight winning pieces
    winPieces.forEach(([r, c]) => {
        const index = r * SIZE + c;
        const piece = boardElement.children[index].querySelector('.piece');
        if (piece) piece.classList.add('win-highlight');
    });

    // Update status UI
    turnIndicator.className = 'turn-indicator win-turn';
    const winnerName = player === 1 ? '黑子' : '白子';
    statusText.textContent = `遊戲結束！${winnerName} 獲勝！`;
    boardElement.dataset.turn = '0'; // Disables hover effects
    
    // Show modal slightly after animation completes
    setTimeout(() => {
        showModal(`${winnerName} 獲勝！`);
    }, 600);
}

function checkWin(r, c, player) {
    // 4 possible lines to form a win: Horizontal, Vertical, Diagonal \ , Anti-diagonal /
    const directions = [
        [ [0, 1], [0, -1] ],   // Left-Right
        [ [1, 0], [-1, 0] ],   // Up-Down
        [ [1, 1], [-1, -1] ],  // Diagonal \
        [ [1, -1], [-1, 1] ]   // Anti-diagonal /
    ];

    for (let axis of directions) {
        let count = 1;
        let pieces = [[r, c]];

        for (let dir of axis) {
            let dr = r + dir[0];
            let dc = c + dir[1];
            
            // Move in the given direction and count consecutive pieces
            while (
                dr >= 0 && dr < SIZE && 
                dc >= 0 && dc < SIZE && 
                boardState[dr][dc] === player
            ) {
                count++;
                pieces.push([dr, dc]);
                dr += dir[0];
                dc += dir[1];
            }
        }

        // If we found 5 or more pieces in a row exactly where placed
        if (count >= 5) {
            return pieces;
        }
    }
    return null;
}

function showModal(msg) {
    winMessage.textContent = msg;
    winModal.classList.remove('hidden');
}

function hideModal() {
    winModal.classList.add('hidden');
}

// Bind reset events
restartBtn.addEventListener('click', initGame);
modalRestartBtn.addEventListener('click', initGame);

// Launch game on initial load
initGame();
