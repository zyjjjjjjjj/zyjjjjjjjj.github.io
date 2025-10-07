const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const debugOutput = document.getElementById("debugOutput");

console.log("loading images");

const article1Img = new Image();
const article2Img = new Image();
const article3Img = new Image();
article2Img.src = 'project/posts/OptiX based path tracing renderer/pathTracing.jpeg';
const link2 = "project/posts/OptiX based path tracing renderer/pathTracing.html";
article3Img.src = 'project/posts/Dynamic Machine/Dynamic Machine.jpeg';
const link3 = "project/posts/Dynamic Machine/Dynamic Machine.html";
article1Img.src = 'project/posts/Social Agent/socialAgentPage.jpg';
const link1 = "https://pku-mocca.github.io/Social-Agent-Page/";

// Load images
const marioRightImg = new Image();
marioRightImg.src = 'res/marioRight.png'; 
const marioLeftImg = new Image();
marioLeftImg.src = 'res/marioLeft.png'; 
let marioImg = marioRightImg;

const marioRunRight1Img = new Image();
marioRunRight1Img.src = 'res/marioRunRight1.png'; 
const marioRunRight2Img = new Image();
marioRunRight2Img.src = 'res/marioRunRight2.png'; 
const marioRunRight3Img = new Image();
marioRunRight3Img.src = 'res/marioRunRight3.png'; 

const marioRunLeft1Img = new Image();
marioRunLeft1Img.src = 'res/marioRunLeft1.png'; 
const marioRunLeft2Img = new Image();
marioRunLeft2Img.src = 'res/marioRunLeft2.png'; 
const marioRunLeft3Img = new Image();
marioRunLeft3Img.src = 'res/marioRunLeft3.png'; 

const marioJumpLeftImg = new Image();
marioJumpLeftImg.src = 'res/marioJumpLeft.png'; 
const marioJumpRightImg = new Image();
marioJumpRightImg.src = 'res/marioJumpRight.png'; 
let marioJumpImg = marioJumpRightImg;

const brickImg = new Image();
brickImg.src = 'res/brick.png'; // Replace 'brick.png' with your brick image file path

const coinImg = new Image();
coinImg.src = 'res/coin.png';
const coin2Img = new Image();
coin2Img.src = 'res/coin2.png';

const wallImg = new Image();
wallImg.src = 'res/wall.png';

const luckyImg = new Image();
luckyImg.src = 'res/lucky.png';

const pipeImg = new Image();
pipeImg.src = 'res/pipe.png';

const cloud1Img = new Image();
cloud1Img.src = 'res/cloud1.png';
const cloud2Img = new Image();
cloud2Img.src = 'res/cloud2.png';
const cloud3Img = new Image();
cloud3Img.src = 'res/cloud3.png';

const yahahaImg = new Image();
yahahaImg.src = 'res/yahaha.png';

var yahahaAudio = new Audio('res/yahaha.mp3');
var byeAudio = new Audio('res/bye.mp3');
var playAudio = false;

var pipeLink;

console.log("images loaded");

// Game variables
const tileSize = 32; // Size of each tile
const map = [
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,      0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0 , 4, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 4, 0, 4, 4, 4, 0, 4, 0, 0, 0,  4, 0, 0, 0, 0, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 11, 0, 0, 0, 0,     0, 0, 5 , 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 5 , 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 5 , 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0 , 4, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0],
    [5, 0, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 4, 0, 4, 0, 0, 0, 4, 0, 12, 0, 4, 0, 0, 0, 4, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,     0, 0, 21, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 22, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 23, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 4, 0 , 4, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 11, 0, 0, 0,  4, 4, 4, 4, 0, 4, 4, 0, 0, 4, 0, 0, 0,  4, 0, 0, 0, 4, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0 , 4, 4, 0, 0, 0, 4, 4, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  4, 0, 0, 4, 0, 4, 0, 0, 0, 4, 0, 0, 0,  4, 0, 0, 0, 4, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,     0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0 , 4, 0, 4, 0, 4, 0, 4, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 4, 0, 4, 4, 4, 0, 4, 4, 4, 0,  4, 4, 4, 0, 0, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,      0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0 , 4, 0, 4, 0, 4, 0, 4, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,       0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 0 , 4, 4, 0, 0, 0, 4, 4, 0, 0, 0, 0],
    [5, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0,       0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 , 5, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 4, 4, 4, 0, 0, 0, 0, 0,       0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 , 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [5, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 10, 10, 0, 0, 0, 0,     0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0,       0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 31,0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 32,0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 33,0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 , 5, 0, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0,       0, 5, 5 , 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 5, 5 , 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 5, 5 , 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 , 5, 0, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 4, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0,       5, 5, 5 , 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,  0, 0, 0, 0, 0, 0, 0, 0, 0,    5, 5, 5 , 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,  0, 0, 0, 0, 0, 0, 0, 0, 0,    5, 5, 5 , 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 , 5, 0, 0, 0, 0, 0],
    [5, 7, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,       2, 2, 2 , 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,  2, 2, 2, 2, 2, 2, 2, 2, 2,    2, 2, 2 , 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,  2, 2, 2, 2, 2, 2, 2, 2, 2,    2, 2, 2 , 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,  2, 2, 2, 2, 2, 2, 2, 2, 2,    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2 , 5],
    [5, 0, 0, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,       3, 3, 3 , 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,  3, 3, 3, 3, 3, 3, 3, 3, 3,    3, 3, 3 , 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,  3, 3, 3, 3, 3, 3, 3, 3, 3,    3, 3, 3 , 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,  3, 3, 3, 3, 3, 3, 3, 3, 3,    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3 , 5],
];

let viewport = 320;
let viewport_speed = 0;

let angle = 0;

let gravity = 1300;

let mario = {
    x: 530,
    y: canvas.height - tileSize * 5,
    width: 32,
    height: 64 ,
    dx: 0,
    dy: 0,
    acceleration: 350,
    maxSpeed: 250,
    jumpspeed: -550,
    jumping: false,
    onPipe: false,
    onGround: false,
    underBrick: false,
    getOut: false,
    frame: 0,
    direction: 'right'
};

// Event listeners
window.addEventListener('keydown', handleKeyDown);
window.addEventListener('keyup', handleKeyUp);
/*
document.addEventListener('keydown', function(event) {
    if (event.key === ' '||event.key === 'ArrowUp') { // 判断是否按下空格键
        event.preventDefault(); // 阻止默认行为
    }
    else if (event.key === 'ArrowDown') { // 判断是否按下空格键
        event.preventDefault(); // 阻止默认行为
    }
});
*/
let pressDown = false;
let pressRight = false;
let pressLeft = false;
let pressUp = false;

function handleKeyDown(e) {
    if (e.key === 'ArrowRight') {
        pressRight = true;
    } else if (e.key === 'ArrowLeft') {
        pressLeft = true;
    } else if (e.key === ' '||e.key === 'ArrowUp') { // Space key for jumping
        e.preventDefault(); 
        if (!pressUp && mario.onGround) {
            mario.dy = mario.jumpspeed;
            mario.jumping = true;
            mario.onGround = false;
        }
        pressUp = true;
    }else if (e.key === 'ArrowDown') {
        e.preventDefault(); 
        pressDown = true;
    }
}
 
function handleKeyUp(e) {
    if (e.key === 'ArrowLeft') {
        pressLeft = false;
    }
    else if(e.key === 'ArrowRight'){
        pressRight = false;
    }
    else if (e.key === ' '||e.key === 'ArrowUp') { // Space key for jumping
        pressUp = false;
    }
    else if (e.key === 'ArrowDown') {
        pressDown = false;
    }
}

document.getElementById('right').addEventListener('touchstart', function() {
    byeAudio.load();
    pressRight = true;
});

document.getElementById('right').addEventListener('touchend', function() {
    pressRight = false;
});

document.getElementById('left').addEventListener('touchstart', function() {
    yahahaAudio.load();
    pressLeft = true;
});

document.getElementById('left').addEventListener('touchend', function() {
    pressLeft = false;
});

document.getElementById('up').addEventListener('touchstart', function() {
    yahahaAudio.load();
    pressUp = true;
    if (mario.onGround) {
        mario.dy = mario.jumpspeed;
        mario.jumping = true;
        mario.onGround = false;
    }
});

document.getElementById('up').addEventListener('touchend', function() {
    pressUp = false;
});

document.getElementById('down').addEventListener('touchstart', function() {
    pressDown = true;
});

document.getElementById('down').addEventListener('touchend', function() {
    pressDown = false;
});

let delta_frame = 1;
function handleInput(deltaTime) {
    if(pressDown)
    {
        if(mario.height === 64&&!mario.onPipe){
            mario.height = 32;
            mario.y += 32;
            //ctx.drawImage(marioImg, mario.x - viewport, mario.y, mario.width, mario.height);
        }
        if(mario.onPipe)
        {
            pressDown = false;
            pressRight = false;
            pressLeft = false;
            pressUp = false;
            window.location.href = pipeLink;
        }
    }
    else
    {
        if(mario.height != 64&&!mario.underBrick){
            //mario.y -= 32;
            //mario.height = 64;
            //ctx.drawImage(marioImg, mario.x - viewport, mario.y, mario.width, mario.height);
        }
    }

    if(pressUp)
    {
    }

    if(pressRight&&!pressLeft)
    {
        if(frame/20 < 1)
            marioImg = marioRunRight1Img;
        else if(frame/20 < 2)
            marioImg = marioRunRight2Img;
        else if(frame/20 < 3)
            marioImg = marioRunRight3Img;
        //marioImg = marioRightImg;
        marioJumpImg = marioJumpRightImg;
        //mario.dx = mario.speed;
        if(mario.dx < 0)
            mario.dx += 2 * mario.acceleration * deltaTime;
        else
           mario.dx += mario.acceleration * deltaTime;

        if(mario.dx > mario.maxSpeed)
            mario.dx = mario.maxSpeed;
        mario.direction = 'right';
        frame = (frame + deltaTime * 60) % 60;
    }
    else if(pressLeft&&!pressRight)
    {
        if(frame/20 < 1)
            marioImg = marioRunLeft1Img;
        else if(frame/20 < 2)
            marioImg = marioRunLeft2Img;
        else if(frame/20 < 3)
            marioImg = marioRunLeft3Img;
       //marioImg = marioLeftImg;
        marioJumpImg = marioJumpLeftImg;
        //mario.dx = -mario.speed;
        if(mario.dx > 0)
            mario.dx -= 2 * mario.acceleration * deltaTime;
        else
            mario.dx -= mario.acceleration * deltaTime;

        if(mario.dx < -mario.maxSpeed)
            mario.dx = -mario.maxSpeed;
        mario.direction = 'left';
        frame = (frame + deltaTime * 60) % 60;
    }
    else{
        if(mario.dx > 0)
        {
            mario.dx -= mario.acceleration * deltaTime;
            if(mario.dx < 0)
                mario.dx = 0;
        }
        else if(mario.dx < 0)
        {
            mario.dx += mario.acceleration * deltaTime;
            if(mario.dx > 0)
                mario.dx = 0;
        }
        //viewport_speed = mario.dx;
        frame = 0;
        if(mario.direction === 'left')
            marioImg = marioLeftImg;
        else
            marioImg = marioRightImg;
    }
}

let lastTime = 0;
let deltaTime = 0;

function draw(currentTime) {

    if (!lastTime) 
        lastTime = currentTime;
    deltaTime = (currentTime - lastTime) / 1000; // 转换为秒
    lastTime = currentTime;
    
    // Clear canvas
    ctx.fillStyle = 'rgb(86, 121, 186)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    angle += Math.PI / 180 * 90 * deltaTime; 
    

    // Draw map
    let col_start = Math.max(0, Math.floor((viewport - 16 * tileSize) / 32));
    let col_end = Math.min(map[0].length, Math.ceil((viewport + canvas.width + 5 * tileSize) / 32));
    for (let row = 0; row < map.length; row++) {
        for (let col = col_start; col < col_end; col++) {

            if(map[row][col] === 21)
            {
                ctx.drawImage(article1Img, col * tileSize - viewport, row * tileSize, 16*tileSize, 9*tileSize);
            }

            if(map[row][col] === 22)
            {
                ctx.drawImage(article2Img, col * tileSize - viewport, row * tileSize, 16*tileSize, 9*tileSize);
            }

            if(map[row][col] === 23)
            {
                ctx.drawImage(article3Img, col * tileSize - viewport, row * tileSize, 16*tileSize, 9*tileSize);
            }

            if (map[row][col] === 11) {
                ctx.drawImage(cloud1Img, col * tileSize - viewport, row * tileSize, 2*tileSize, 2*tileSize);
            }

            if (map[row][col] === 12) {
                ctx.drawImage(cloud2Img, col * tileSize - viewport, row * tileSize, 4*tileSize, 2*tileSize);
            }

            if (map[row][col] === 13) {
                ctx.drawImage(cloud3Img, col * tileSize - viewport, row * tileSize, 6*tileSize, 2*tileSize);
            }

            if (map[row][col] === 2) {
                ctx.fillStyle = 'green';
                 ctx.fillRect(col * tileSize - viewport, row * tileSize, tileSize, 0.5*tileSize);
            }

            if (map[row][col] === 3) {
                ctx.fillStyle = "rgb(96, 48, 0)";
                ctx.fillRect(col * tileSize - viewport, row * tileSize - 0.5*tileSize, tileSize*1.1, 1.5*tileSize);
            }

            if (map[row][col] === 1) {
                ctx.drawImage(brickImg, col * tileSize - viewport, row * tileSize, tileSize, tileSize);
            }

            if (map[row][col] === 4) {
                //ctx.rotate(angle);
                let cosine = Math.cos(angle);
                if(cosine>=0) cosine = 0.8*cosine + 0.2;
                if(cosine<0) cosine = -0.8*cosine + 0.2;
                let coinWidth = cosine * tileSize;
                let bias = 0.5*(1 - cosine) * tileSize;
                if(Math.cos(angle) > 0)
                    ctx.drawImage(coinImg, col * tileSize - viewport + bias, row * tileSize, coinWidth, tileSize);
                else
                    ctx.drawImage(coin2Img, col * tileSize - viewport + bias, row * tileSize, coinWidth, tileSize);
                //ctx.rotate(-angle);
            }

            if (map[row][col] === 5) {
                ctx.drawImage(wallImg, col * tileSize - viewport, row * tileSize, tileSize, tileSize);
            }

            if (map[row][col] === 6) {
                ctx.drawImage(luckyImg, col * tileSize - viewport, row * tileSize, tileSize, tileSize);
            }

            if (map[row][col] === 7) {
                ctx.drawImage(pipeImg, col * tileSize - viewport, row * tileSize, 2.0*tileSize, 2.0*tileSize);
            }

            if (map[row][col] === 9) {
                ctx.drawImage(yahahaImg, col * tileSize - viewport, row * tileSize, 2.0*tileSize, 2.0*tileSize);
                if(playAudio &&col * tileSize - viewport < 32)
                {
                    byeAudio.play();
                    playAudio = false;
                }
            }
        }
    }

    handleInput(deltaTime);


    // Draw Mario
    if(mario.jumping)
        ctx.drawImage(marioJumpImg, mario.x - viewport, mario.y, mario.width, mario.height);
    else
        ctx.drawImage(marioImg, mario.x - viewport, mario.y, mario.width, mario.height);

    // Update Mario's position
    //mario.x += mario.dx;
    //mario.y += mario.dy;
    let next_x = mario.x + mario.dx * deltaTime;
    let next_y = mario.y + mario.dy * deltaTime;

    mario.onPipe = false;
    mario.getOut = mario.underBrick;
    mario.underBrick = false

    // Gravity
    mario.dy += gravity * deltaTime; 
    mario.onGround = false;
    /*
    if (next_y + mario.height < canvas.height) {
        mario.dy += 0.3 ; // Gravity
        mario.onGround = false;
        //mario.jumping = true;
    } else {
        mario.dy = 0;
        mario.jumping = false;
        next_y = canvas.height - mario.height;
    }
    */

    // Collision detection with map
    let row_start = Math.max(0, Math.floor((next_y - 1 * tileSize) / 32));
    let row_end = Math.min(map.length, Math.ceil((next_y + mario.height + 3 * tileSize) / 32));
    col_start = Math.max(0, Math.floor((next_x - 1 * tileSize) / 32));
    col_end = Math.min(map[0].length, Math.ceil((next_x + canvas.width + 3 * tileSize) / 32));
    for (let row = row_start; row < row_end; row++) {
        for (let col = col_start; col < col_end; col++) {
            if (map[row][col] != 0) {

                brick = {
                    x: col * tileSize,
                    y: row * tileSize,
                    width: tileSize,
                    height: tileSize
                };

                if(map[row][col] === 7)
                {
                    brick.width = 2.0 * tileSize;
                    brick.height = 2.0 * tileSize;
                }

                if(map[row][col] === 4)
                {
                    brick.x += 0.125 * tileSize;
                    brick.y += 0.125 * tileSize;
                    brick.width = 0.75 * tileSize;
                    brick.height = 0.75 * tileSize;
                }

                if (
                    next_x < (brick.x + brick.width) &&
                    (next_x + mario.width) > brick.x &&
                    next_y <= (brick.y + brick.height) &&
                    (next_y + mario.height) >= brick.y
                ){
                    
                    if(map[row][col] === 4)
                    {
                        map[row][col] = 0;
                        continue;
                    }    
                    if(map[row][col] > 10)
                        continue;
                    // Determine collision direction
                    const bottomCollision = next_y + mario.height - brick.y;
                    const topCollision = brick.y + brick.height - next_y;
                    const rightCollision = next_x + mario.width - brick.x;
                    const leftCollision = brick.x + brick.width - next_x;
    
                    // Resolve collision based on direction
                    if (bottomCollision < topCollision && bottomCollision < rightCollision && bottomCollision < leftCollision) {
                        // Mario hits the bottom of the brick
                        if(map[row][col] === 10)
                            continue;
                        if(mario.dy >= 0)
                        {
                            mario.dy = 0;
                            //mario.jumping = false;
                        }
                        next_y = brick.y - mario.height;
                        if(map[row][col] === 7)
                        {
                            mario.onPipe = true;
                            if(map[row+1][col] === 0)
                            {
                                pipeLink = "trap.html"
                            }
                            else if(map[row+1][col] === 31)
                            {
                                pipeLink = link1;
                            }
                            else if(map[row+1][col] === 32)
                            {
                                pipeLink = link2;
                            }
                            else if(map[row+1][col] === 33)
                            {
                                pipeLink = link3;
                            }
                        }
                    } else if (topCollision < bottomCollision && topCollision < rightCollision && topCollision < leftCollision) {
                        // Mario hits the top of the brick
                        if(topCollision != 0  && mario.dy <= 0)
                        {
                            if(map[row][col] === 10)
                            {
                                map[row][col] = 5;
                            }
                            mario.dy = 0;
                            //mario.jumping = false;
                            next_y = brick.y + brick.height;
                            if(map[row][col] === 6)
                            {
                                if(map[row-2][col] === 8)
                                {
                                    yahahaAudio.play();
                                    playAudio = true;
                                    map[row-2][col] = 9;
                                }
                            }
                        }
                        mario.underBrick = true;
                    } else if (rightCollision < leftCollision && rightCollision < topCollision && rightCollision < bottomCollision) {
                        // Mario hits the right side of the brick
                        //mario.dx = 0;
                        if(map[row][col] === 10)
                            continue;
                        viewport_speed = 0;
                        next_x = brick.x - mario.width;
                        //mario.dx = 0;
                    } else if (leftCollision < rightCollision && leftCollision < topCollision && leftCollision < bottomCollision) {
                        // Mario hits the left side of the brick
                        //mario.dx = 0;
                        if(map[row][col] === 10)
                            continue;
                        viewport_speed = 0;
                        next_x = brick.x + brick.width;
                        //mario.dx = 0;
                    }
                    
                    // Check if Mario is on the ground
                    if(next_y + mario.height === brick.y)
                    {
                        mario.onGround = true;
                        //on_ground = true;
                        mario.jumping = false;
                    }
                    else{
                    }
                }
                else
                {
                }
            }
        }
    }

    if(mario.getOut&&!mario.underBrick&&!pressDown)
    {
        mario.getOut = true;
        if(mario.height === 32){
            mario.y -= 32;
            next_y -= 32;
            mario.height = 64;
            ctx.drawImage(marioImg, mario.x - viewport, mario.y, mario.width, mario.height);
        }
    }

    mario.x = next_x;
    mario.y = next_y;

    if(mario.dx < 0 && mario.x < viewport + 400)
    {
        viewport_speed = mario.dx;
    }
    else if(mario.dx > 0 && mario.x > viewport + 400)
    {
        viewport_speed = mario.dx;
    }
    else
    {
        viewport_speed = 0;
    }

    if(mario.x < 0)mario.x = 0;
    if(mario.y + mario.height > canvas.height - 64)mario.y = canvas.height - 64 - mario.height;
    viewport += viewport_speed * deltaTime;
    if(viewport < 0)viewport = 0;
    //debugOutput.innerHTML = mario.dy;

    requestAnimationFrame(draw);
}

requestAnimationFrame(draw);
