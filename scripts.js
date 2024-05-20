// JavaScript 文件

document.addEventListener('DOMContentLoaded', function () {
  const menuIcon = document.getElementById('menu-icon');
  const navList = document.getElementById('nav-list');

  menuIcon.addEventListener('click', function () {
    navList.classList.toggle('show');
  });
});

// 待显示的文本列表
const texts = [
    "Welcome to My Website!",
  ];
  
  // 获取要显示文本的元素
  const typingTextElement = document.getElementById("typing-text");
  
  // 初始文本索引
  let textIndex = 0;
  
  // 计数器
  let charIndex = 0;
  
  // 设置初始文本为空字符串
  typingTextElement.textContent = "";
  
  // 定义打字效果函数
  function typeEffect() {
    if (charIndex < texts[textIndex].length) {
      typingTextElement.textContent += texts[textIndex].charAt(charIndex);
      charIndex++;
    } else {
      // 打字结束后，清空文本并准备下一个文本
      clearInterval(typingInterval);
      setTimeout(eraseEffect, 2000); // 设置暂停时间
    }
  }
  
  // 定义擦除效果函数
  function eraseEffect() {
    while (charIndex > 0) {
      typingTextElement.textContent = texts[textIndex].substring(0, charIndex - 1);
      charIndex--;
    } 
    {
      // 擦除结束后，准备显示下一个文本
      textIndex = (textIndex + 1) % texts.length; // 循环遍历文本列表
      typingInterval = setInterval(typeEffect, 100); // 设置打字效果触发间隔
    }
  }
  
  // 页面加载时开始打字效果
  let typingInterval = setInterval(typeEffect, 100);
  
$(document).ready(function () {
    var swiper = new Swiper('.swiper-container', {
        pagination: '.swiper-pagination',
        nextButton: '.swiper-button-next',
        prevButton: '.swiper-button-prev',
        paginationClickable: true,
        spaceBetween: 30,
        centeredSlides: true,
        autoplay: 2500,
        autoplayDisableOnInteraction: false
    });
});