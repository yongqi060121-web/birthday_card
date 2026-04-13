document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    const scenes = document.querySelectorAll('.scene');
    const countdownNumber = document.getElementById('countdown-number');
    const wishBtn = document.getElementById('wish-btn');
    const wishTimer = document.getElementById('wish-timer');
    const wishMessage = document.getElementById('wish-message');
    const wishesContainer = document.getElementById('wishes-container');
    const finalContainer = document.querySelector('.final-container h1');
    const startBtn = document.getElementById('start-btn');
    const nameInput = document.getElementById('name-input');
    const candlesContainer = document.querySelector('.candles');

    let birthdayName = "亲爱的";
    let currentSceneIndex = 0;
    let animationId;
    let bgMode = 'snow'; // snow, firework, starry

    // 蓝色+绿色+紫色的调色板
    const colors = ['#4169e1', '#32cd32', '#9370db', '#00ced1', '#7fff00', '#ba55d3'];

    // 初始化蜡烛
    function initCandles() {
        candlesContainer.innerHTML = '';
        for (let i = 0; i < 8; i++) {
            const candle = document.createElement('div');
            candle.className = 'candle';
            const flame = document.createElement('div');
            flame.className = 'flame';
            candle.appendChild(flame);
            candlesContainer.appendChild(candle);
        }
    }
    initCandles();

    // 初始化 Canvas 尺寸
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // --- 动画效果实现 ---

    // 1. 细雪效果
    const particles = [];
    function createSnow() {
        for (let i = 0; i < 100; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                r: Math.random() * 3 + 1,
                v: Math.random() * 1 + 0.5,
                color: colors[Math.floor(Math.random() * colors.length)] // 加入配色
            });
        }
    }

    function drawSnow() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let p of particles) {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        updateSnow();
    }

    function updateSnow() {
        for (let p of particles) {
            p.y += p.v;
            p.x += Math.sin(p.y / 50) * 0.5;
            if (p.y > canvas.height) {
                p.y = -10;
                p.x = Math.random() * canvas.width;
            }
        }
    }

    // 2. 烟花效果
    const fireworks = [];
    const sparks = [];
    function createFirework() {
        if (Math.random() < 0.05) {
            fireworks.push({
                x: Math.random() * canvas.width,
                y: canvas.height,
                tx: Math.random() * canvas.width,
                ty: Math.random() * (canvas.height / 2),
                v: 4 + Math.random() * 3,
                color: colors[Math.floor(Math.random() * colors.length)] // 使用我们的调色板
            });
        }
    }

    function drawFireworks() {
        ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let i = fireworks.length - 1; i >= 0; i--) {
            let f = fireworks[i];
            ctx.fillStyle = f.color;
            ctx.beginPath();
            ctx.arc(f.x, f.y, 3, 0, Math.PI * 2);
            ctx.fill();

            f.y -= f.v;
            if (f.y <= f.ty) {
                for (let j = 0; j < 60; j++) {
                    sparks.push({
                        x: f.x,
                        y: f.y,
                        vx: (Math.random() - 0.5) * 8,
                        vy: (Math.random() - 0.5) * 8,
                        life: 100,
                        color: f.color
                    });
                }
                fireworks.splice(i, 1);
            }
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
            let s = sparks[i];
            ctx.fillStyle = s.color;
            ctx.globalAlpha = s.life / 100;
            ctx.beginPath();
            ctx.arc(s.x, s.y, 1.5, 0, Math.PI * 2);
            ctx.fill();
            s.x += s.vx;
            s.y += s.vy;
            s.vy += 0.08; 
            s.life--;
            if (s.life <= 0) sparks.splice(i, 1);
        }
        ctx.globalAlpha = 1;
    }

    // 3. 星空与流星效果
    const stars = [];
    const meteors = [];
    function initStarry() {
        stars.length = 0;
        for (let i = 0; i < 200; i++) {
            stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                r: Math.random() * 1.5,
                o: Math.random(),
                c: colors[Math.floor(Math.random() * colors.length)]
            });
        }
    }

    function drawStarry() {
        // 背景渐变
        const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        grad.addColorStop(0, "#000033");
        grad.addColorStop(0.5, "#000011");
        grad.addColorStop(1, "#1a0033");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let s of stars) {
            ctx.fillStyle = s.c;
            ctx.globalAlpha = Math.abs(Math.sin(Date.now() / 1000 + s.o * 10));
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        if (Math.random() < 0.02) {
            meteors.push({
                x: Math.random() * (canvas.width * 0.5), // 从左侧开始
                y: Math.random() * (canvas.height * 0.5), // 从上部开始
                v: 8 + Math.random() * 10,
                len: 60 + Math.random() * 100,
                color: colors[Math.floor(Math.random() * colors.length)]
            });
        }

        ctx.lineWidth = 3;
        for (let i = meteors.length - 1; i >= 0; i--) {
            let m = meteors[i];
            ctx.strokeStyle = m.color;
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(m.x - m.len, m.y - m.len); // 尾巴在左上方，头在右下方
            ctx.stroke();
            m.x += m.v; // 向右
            m.y += m.v; // 向下
            if (m.y > canvas.height + 200 || m.x > canvas.width + 200) meteors.splice(i, 1);
        }
    }

    // 主动画循环
    function animate() {
        if (bgMode === 'snow') {
            drawSnow();
        } else if (bgMode === 'firework') {
            createFirework();
            drawFireworks();
        } else if (bgMode === 'starry') {
            drawStarry();
        }
        animationId = requestAnimationFrame(animate);
    }

    // --- 场景控制 ---

    const wishes = [
        "生日快乐！🎂", "愿你所有的梦想都成真 ✨", "永远年轻，永远热泪盈眶 🌟",
        "祝你每天都开开心心 😄", "平安喜乐，万事顺意 🌈", "你是最棒的！👍",
        "愿你的生活充满阳光 ☀️", "年年有今日，岁岁有今朝 🎊", "越来越漂亮/帅气 💃🕺",
        "好运连连，惊喜不断 🎁", "身体健康，万事大吉 🧧", "梦想成真，前程似锦 🚀",
        "愿你眼中总有光芒，活成自己喜欢的模样 🌟", "愿你三冬暖，愿你春不寒 🌸",
        "所有的美好都如期而至 🎈", "被这个世界温柔以待 💖", "未来可期，平安顺遂 🚀",
        "愿你所得皆所愿，所失皆无碍 🍃", "愿你往后路途，深情不再枉付 🌹",
        "Happy Birthday! 🥳", "天天开心，事事顺心 🌻", "愿你被时光温柔对待 🕰️",
        "一生被爱，一生可爱 ❤️", "心想事成，万事胜意 🍀", "眼里有星辰，心中有山海 🌌",
        "愿你活得洒脱，笑得灿烂 ✨", "不负韶华，未来可期 🎓", "岁岁平安，万事如意 🏮",
        "永远十八岁！🎈", "做自己的英雄，也做自己的小公举 👑", "生活明朗，万物可爱 🌈",
        "愿你余生皆是欢喜 🎈", "祝你财源滚滚，好运不断 💰", "梦想万岁，青春永驻 ✊",
        "愿你遍历山河，觉得人间值得 🏞️", "愿你这一生，活成自己喜欢的样子 🎨",
        "星光不问赶路人，时光不负有心人 🌠", "前路坦荡，未来闪光 ✨", "愿你心之所向，皆能抵达 🌊",
        "生如夏花，灿烂夺目 🌸", "愿你拥有一切美好与温柔 🧸", "愿你每天都被幸福包围 🥰",
        "平安、喜乐、健康、富足 🧧", "你是人间四月天，是温暖与爱 🌷", "愿你岁岁常欢愉，万事皆胜意 🧧",
        "愿你的才华支撑起你的梦想 🚀", "世界辽阔，愿你无惧风雨 🌪️", "生活不必太拥挤，愿你活得漂亮 💄",
        "愿你如愿以偿，万事顺遂 🧧", "一岁一礼，一寸一欢喜 🎁", "希望你以后每一个梦都是甜的 🍯",
        "愿你一生努力，一生被爱 💝", "祝你所得皆所愿，所行化坦途 🛣️", "愿你眼中总有光芒 🌟",
        "愿你永远单纯，永远善良 🦄", "愿你出走半生，归来仍是少年 👦", "生日快乐，我的小幸运 🍀",
        "愿你成为自己喜欢的模样 🎨", "愿你每一份努力都不被辜负 🏋️", "愿你每天都能遇见美好 🌈",
        "祝你眼里有笑，心里有暖 ☀️", "愿你生活明朗，万物可爱 🍬", "愿你所求皆如愿 🎊",
        "愿你被这个世界温柔以待 🌏", "祝你快乐，不止今天 🎈", "愿你心中有梦，脚下有路 👟",
        "愿你一生平平安安，健健康康 🍎", "祝你繁花似锦，前程远大 🌸", "愿你岁岁常相见 🕰️",
        "愿你生活里有茶有诗 🍵", "祝你生日快乐，美梦成真 ✨", "愿你一生温柔且坚定 🦋",
        "愿你活成自己的太阳 ☀️", "祝你平安喜乐，万事胜意 🍀", "愿你所得皆所想 🎁",
        "愿你笑口常开，好运自然来 😄", "祝你青春永驻，魅力无限 💃", "愿你每天都有小确幸 🌈",
        "愿你所得皆所愿，所遇皆所求 🧧", "祝你生日快乐，事业有成 🚀", "愿你被幸福包围 🥰",
        "愿你眼中常有光，心中常有爱 ❤️", "祝你天天好心情，月月好运气 🌙", "愿你所得皆惊喜 🎁",
        "愿你所有的坚持都有回报 🏅", "愿你所得皆如愿，所行皆坦途 🛣️", "祝你生日快乐，永远幸福 🥂",
        "愿你拥有长久的欢喜 🎈", "愿你未来的日子里，满眼都是阳光 ☀️", "愿你所有的愿望都能开花结果 🌸",
        "愿你的一生，活成自己喜欢的模样 🎨", "愿你拥有一个充实而快乐的一年 🎊", "愿你每天都能笑得灿烂 ☀️",
        "愿你永远有一颗童心 🧸", "愿你生活如诗，岁月如歌 🎵", "祝你生日快乐，万事如意 🍀",
        "愿你所得皆所盼，所求皆所愿 🧧", "愿你未来的路，繁花似锦 🌸", "祝你永远年轻，永远热诚 🌟",
        "愿你余生不将就，不回眸，笑得温柔 🍃", "愿你此生尽兴，赤诚善良 🌈", "愿你每一个日子都闪闪发光 ✨",
        "愿你想要的都拥有，得不到的都释怀 💝", "愿你成为自己的英雄，无坚不摧 🦸", "愿你三冬暖，春不寒 🌸",
        "愿你天黑有灯，下雨有伞 ☔", "愿你一路上有良人相伴 🤝", "愿你所得皆所期，所失皆无碍 🍃",
        "愿你往后路途，深情不再枉付 🌹", "愿你眼里有星辰，心中有大海 🌊", "愿你此生无忧，岁岁平安 🍎",
        "愿你所求皆如愿，所行化坦途 🛣️", "愿你永远有梦，永远敢追 🚀", "愿你活得精彩，不负韶华 ✨",
        "愿你心中常有爱，眼里常有笑 😄", "愿你平安喜乐，得偿所愿 🎊", "愿你余生皆是欢愉 🎈",
        "愿你想要的都得到，得不到的都释怀 💝", "愿你成为自己的英雄，勇往直前 🤺", "愿你所遇皆美好 🌈",
        "愿你所有的努力都有回报 🏅", "愿你的一生，活成自己喜欢的样子 🎨", "愿你永远快乐，不止今天 🎈",
        "愿你生活明朗，万物可爱 🍬", "愿你所得皆所盼，所求皆所愿 🧧", "愿你心中有梦，脚下有路 👟",
        "愿你永远单纯，永远善良 🦄", "愿你所得皆惊喜，所遇皆温柔 🌸", "愿你生日快乐，万事顺遂 🍀",
        "愿你未来的路，繁花似锦 🌸", "愿你的一生，被温柔以待 🌏", "愿你活得洒脱，笑得灿烂 ✨",
        "愿你所有愿望都能开花结果 🌸", "愿你每天都能遇见美好 🌈", "愿你的一生，如诗如画 🖼️",
        "愿你眼里总有光，心里总有暖 ☀️", "愿你此生无忧，快乐永驻 🎈", "愿你梦想万岁，青春永驻 ✊",
        "愿你遍历山河，觉得人间值得 🏞️", "愿你这一生，活成自己喜欢的模样 🎨", "愿你眼里有光芒 ✨",
        "愿你所得皆所愿，所行皆坦途 🛣️", "愿你永远快乐，永远热泪盈眶 🌟", "愿你心之所向，皆能抵达 🌊",
        "愿你生如夏花，灿烂夺目 🌸", "愿你拥有一切美好与温柔 🧸", "愿你每天都被幸福包围 🥰",
        "愿你所得皆所期，所失皆无碍 🍃", "愿你永远保持对生活的热爱 ❤️", "愿你生日快乐，岁岁年年 🕰️",
        "愿你前路坦荡，未来闪光 ✨", "愿你所求皆如愿，万事皆胜意 🧧", "愿你永远幸福，永远快乐 🥂",
        "愿你生活里有茶有诗 🍵", "愿你美梦成真，心想事成 ✨", "愿你一生温柔且坚定 🦋",
        "愿你活成自己的太阳 ☀️", "愿你平安喜乐，万事顺意 🌈", "愿你所得皆所想 🎁",
        "愿你笑口常开，好运连连 😄", "愿你青春永驻，魅力无限 💃", "愿你每天都有小确幸 🌈",
        "愿你所得皆所愿，所遇皆所求 🧧", "愿你生日快乐，美梦成真 ✨", "愿你被幸福包围 🥰"
    ];

    startBtn.addEventListener('click', () => {
        birthdayName = nameInput.value || "亲爱的";
        finalContainer.textContent = birthdayName;
        switchScene(1);
    });

    function switchScene(index) {
        scenes[currentSceneIndex].classList.remove('active');
        currentSceneIndex = index;
        setTimeout(() => {
            scenes[currentSceneIndex].classList.add('active');
            startSceneAction(index);
        }, 100);
    }

    function startSceneAction(index) {
        if (index === 1) {
            startCountdown();
        } else if (index === 2) {
            bgMode = 'firework';
            setTimeout(() => {
                wishBtn.classList.remove('hidden');
            }, 5000);
        } else if (index === 3) {
            bgMode = 'starry';
            initStarry();
            startPoppingWishes();
        } else if (index === 4) {
            startBalloons();
        }
    }

    function startCountdown() {
        let count = 3;
        const interval = setInterval(() => {
            count--;
            if (count > 0) {
                countdownNumber.textContent = count;
            } else if (count === 0) {
                countdownNumber.textContent = "Go!";
            } else {
                clearInterval(interval);
                switchScene(2);
            }
        }, 1000);
    }

    wishBtn.addEventListener('click', () => {
        wishBtn.style.display = 'none';
        wishMessage.classList.remove('hidden');
        let timeLeft = 10;
        const timerInterval = setInterval(() => {
            timeLeft--;
            wishTimer.textContent = timeLeft;
            if (timeLeft === 0) {
                clearInterval(timerInterval);
                const flames = document.querySelectorAll('.flame');
                flames.forEach(f => f.classList.add('off'));
                setTimeout(() => switchScene(3), 1000);
            }
        }, 1000);
    });

    function startPoppingWishes() {
        let wishIndex = 0;
        // 使用全部唯一祝福语，并增加弹出密度
        const interval = setInterval(() => {
            if (wishIndex < wishes.length) {
                // 每次弹出 2-3 条不重复的祝福语
                createWishBubble(wishes[wishIndex]);
                if (wishIndex + 1 < wishes.length && Math.random() > 0.3) {
                    createWishBubble(wishes[wishIndex + 1]);
                    wishIndex++;
                }
                if (wishIndex + 1 < wishes.length && Math.random() > 0.6) {
                    createWishBubble(wishes[wishIndex + 1]);
                    wishIndex++;
                }
                wishIndex++;
            } else {
                clearInterval(interval);
                setTimeout(() => switchScene(4), 3000); // 留出更多时间欣赏满屏祝福
            }
        }, 100); // 极速弹出
    }

    function createWishBubble(text) {
        const bubble = document.createElement('div');
        bubble.className = 'wish-bubble';
        bubble.textContent = text;
        // 覆盖更广的范围
        const x = Math.random() * (window.innerWidth - 150);
        const y = Math.random() * (window.innerHeight - 80);
        bubble.style.left = `${x}px`;
        bubble.style.top = `${y}px`;
        // 随机缩放和旋转增加动感
        const scale = 0.8 + Math.random() * 0.5;
        const rotate = (Math.random() - 0.5) * 20;
        bubble.style.transform = `scale(${scale}) rotate(${rotate}deg)`;
        wishesContainer.appendChild(bubble);
        
        // 自动移除，避免 DOM 节点过多导致卡顿
        setTimeout(() => {
            bubble.style.opacity = '0';
            setTimeout(() => bubble.remove(), 1000);
        }, 4000);
    }

    function startBalloons() {
        setInterval(() => {
            const balloon = document.createElement('div');
            balloon.className = 'balloon';
            balloon.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            balloon.style.left = `${Math.random() * 100}vw`;
            balloon.style.animationDuration = `${3 + Math.random() * 4}s`;
            document.querySelector('.balloons').appendChild(balloon);
            setTimeout(() => balloon.remove(), 7000);
        }, 300);
    }

    // 初始化背景
    createSnow();
    animate();
});
