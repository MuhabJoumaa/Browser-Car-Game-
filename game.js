window.addEventListener('load', main, false);
function main() {

	const UPDATE_TIME = 1000 / 60;

	let timer = null;

	let secundomer = document.getElementById("secundomer"); //Получение HTML-элемента таймера

	let canvas = document.getElementById("canvas");
	let ctx = canvas.getContext("2d");
	let scale = 0.2; //Масштаб машинок

	Resize(); //Изменение размера канваса при запуске

	window.addEventListener("resize", Resize); //Сделать канвас размером во всю страницу

	window.addEventListener("keydown", function (e) { KeyDown(e); }); //Слушать команды с клавиатуры

	let objects = []; //Игровые объекты

	class Road {

		constructor(image, y) {
			this.x = 0;
			this.y = y;
			this.loaded = false;
			this.image = new Image();

			let obj = this;

			this.image.addEventListener("load", function () { obj.loaded = true; });

			this.image.src = image;
		}

		Update(road) {

			this.y += speed; //Изображение движется вниз 

			if (this.y > window.innerHeight) {   //Если картинка покидает экран, она меняет своё положение 
				this.y = road.y - canvas.width + speed; //Картинка появляется в верху экрана
			}
		}
	}

	class Car {

		constructor(image, x, y, isPlayer) {
			this.x = x;
			this.y = y;
			this.loaded = false;
			this.dead = false;
			this.isPlayer = isPlayer;

			this.image = new Image();

			let obj = this;

			this.image.addEventListener("load", function () { obj.loaded = true; });

			this.image.src = image;
		}

		Update() {
			if (!this.isPlayer) {
				this.y += speed;
			}

			if (this.y > canvas.height + 50) {
				this.dead = true;
			}
		}

		Collide(car) {
			let hit = false;

			if (this.y < car.y + car.image.height * scale && this.y + this.image.height * scale > car.y) //Лобовое столкновение (по оси y)
			{
				if (this.x + this.image.width * scale > car.x && this.x < car.x + car.image.width * scale) //Боковое столкновение (по оси x)
				{
					hit = true;
				}
			}

			return hit;
		}

		Move(v, d) {
			if (v == "x") {  //Движение по x
				d *= 4; //Увеличение изменения координат x

				this.x += d; //Изменение положения

				//Запрет на выход машины за экран
				if (this.x + this.image.width * scale > canvas.width) {
					this.x -= d;
				}

				if (this.x < 0) {
					this.x = 0;
				}
			}
			else {  //Движение по y
				this.y += d;

				if (this.y + this.image.height * scale > canvas.height) {
					this.y -= d;
				}

				if (this.y < 0) {
					this.y = 0;
				}
			}
		}
	}

	let roads =
		[
			new Road("images/road.jpg", 0),
			new Road("images/road.jpg", canvas.width)
		]; //Фон

	let player = new Car("images/car.png", canvas.width / 2, canvas.height / 2, true); //Объект игрока

	let speed = 5;

	let seconds = 0;
	let minutes = 0;
	let interval;

	function updateTime() {
		seconds++;
		if (seconds === 60) {
			minutes++;
			seconds = 0;
		}
		secundomer.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
		//Увеличение скорости каждые десять секунд
		if (seconds % 10 === 0) {
			speed += 1;
		}
	}

	Start();

	function Start() {
		if (!player.dead) {
			timer = setInterval(Update, UPDATE_TIME); //Обновлять игру 60 раз в секунду
			interval = setInterval(updateTime, 1000); //Обновлять таймер каждую секунду
		}

	}

	function Stop() {
		clearInterval(timer); //Пауза
		clearInterval(interval); //Пауза
		timer = null;
		interval = null;
	}

	function Update() {

		roads[0].Update(roads[1]);
		roads[1].Update(roads[0]);

		if (RandomInteger(0, 10000) > 9700) {   //Создание новой машины
			objects.push(new Car("images/car_green.png", RandomInteger(30, canvas.width - 50), RandomInteger(250, 400) * -1, false));
		}

		player.Update();

		if (player.dead) {
			alert("Crash!");
			Stop();
		}

		let isDead = false;

		for (let i = 0; i < objects.length; i++) {
			objects[i].Update();

			if (objects[i].dead) {
				isDead = true;
			}
		}

		if (isDead) {
			objects.shift();
		}

		let hit = false;

		for (let i = 0; i < objects.length; i++) {
			hit = player.Collide(objects[i]);

			if (hit) {
				alert("Crash!");
				Stop();
				player.dead = true;
				break;
			}
		}

		Draw();
	}

	function Draw() {     //Работа с графикой

		ctx.clearRect(0, 0, canvas.width, canvas.height); //Очистка канваса

		for (let i = 0; i < roads.length; i++) {
			ctx.drawImage
				(
					roads[i].image, //	Изображение
					0, //Первый Х 
					0, //Первый У
					roads[i].image.width, //Последний Х
					roads[i].image.height, //Последний У
					roads[i].x,
					roads[i].y,
					canvas.width,
					canvas.width
				);
		}

		DrawCar(player, true);

		for (let i = 0; i < objects.length; i++) {
			DrawCar(objects[i], false);
		}
	}

	function DrawCar(car, isPlayer) {
		if (!isPlayer) {
			//Нарисовать машину, если ее расположение не пересекается с расположением другой машины, чтобы не рисовать машины друг на друге. Эта проверка только для зеленых машин.
			let overlaps = false;
			for (let i = 0; i < objects.length; i++) {
				if (objects[i] !== car && objects[i].Collide(car)) {
					objects.splice(i, 1);
					overlaps = true;
					break;
				}
			}
			if (!overlaps) {
				ctx.drawImage
					(
						car.image,
						0,
						0,
						car.image.width,
						car.image.height,
						car.x,
						car.y,
						car.image.width * scale,
						car.image.height * scale
					);
			}
		} else {
			ctx.drawImage
				(
					car.image,
					0,
					0,
					car.image.width,
					car.image.height,
					car.x,
					car.y,
					car.image.width * scale,
					car.image.height * scale
				);
		}
	}

	function KeyDown(e) {    //Управление
		switch (e.keyCode) {

			case 65: //Влево
				player.Move("x", -speed);
				break;

			case 68: //Вправо
				player.Move("x", speed);
				break;

			case 87: //Вперёд
				player.Move("y", -speed);
				break;

			case 83: //Назад
				player.Move("y", speed);
				break;

			case 27: //Пауза
				if (timer == null) {
					Start();
				}
				else {
					Stop();
				}
				break;
		}
	}

	function Resize() {
		canvas.width = window.innerWidth;
		canvas.height = window.innerHeight;
	}

	function RandomInteger(min, max) {
		let rand = min - 0.5 + Math.random() * (max - min + 1);
		return Math.round(rand);
	}
}
