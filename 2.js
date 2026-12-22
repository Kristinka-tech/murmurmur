class Weapon {
  constructor(name, attack, durability, range) {
    this.name = name;
    this.attack = attack;
    this.durability = durability;
    this.initDurability = durability;
    this.range = range;
  }
  takeDamage(damage) {
    this.durability -= damage;
    if (this.durability < 0) {
      this.durability = 0;
    }
  }
  getDamage() {
    if (this.durability <= 0) {
      return 0;
    }
    if (this.durability >= this.initDurability * 0.3) {
      return this.attack;
    } else {
      return this.attack / 2;
    }
  }
  isBroken() {
    return this.durability === 0;
  }
}
class Arm extends Weapon {
  constructor() {
    super('Рука', 1, Infinity, 1);
  }
}
class Bow extends Weapon {
  constructor() {
    super('Лук', 10, 200, 3);
  }
}
class Sword extends Weapon {
  constructor() {
    super('Меч', 25, 500, 1);
  }
}
class Knife extends Weapon {
  constructor() {
    super('Нож', 5, 300, 1);
  }
}
class Staff extends Weapon {
  constructor() {
    super('Посох', 8, 300, 2);
  }
}
class LongBow extends Bow {
  constructor() {
    super();
    this.name = 'Длинный лук';
    this.attack = 15;
    this.range = 4;
  }
}
class Axe extends Sword {
  constructor() {
    super();
    this.name = 'Секира';
    this.attack = 27;
    this.durability = 800;
    this.initDurability = 800;
  }
}
class StormStaff extends Staff {
  constructor() {
    super();
    this.name = 'Посох Бури';
    this.attack = 10;
    this.range = 3;
  }
}
class Player {
  constructor(position, name) {
    this.life = 100;
    this.initLife = 100;
    this.magic = 20;
    this.initMagic = 20;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;
    this.description = 'Игрок';
    this.weapon = new Arm();
    this.position = position;
    this.name = name;
  }
  getLuck() {
    let randomNumber = Math.random() * 100;
    return (randomNumber + this.luck) / 100;
  }
  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }
    let weaponDamage = this.weapon.getDamage();
    return (this.attack + weaponDamage) * this.getLuck() / distance;
  }
  takeDamage(damage) {
    this.life -= damage;
    if (this.life < 0) {
      this.life = 0;
    }
    console.log(this.name + ' получает ' + damage.toFixed(2) + ' урона. Осталось здоровья: ' + this.life.toFixed(2));
  }
  isDead() {
    return this.life === 0;
  }
  moveLeft(distance) {
    let step = Math.min(Math.abs(distance), this.speed);
    this.position -= step;
    console.log(this.name + ' перемещается влево на ' + step + '. Позиция: ' + this.position);
  }
  moveRight(distance) {
    let step = Math.min(Math.abs(distance), this.speed);
    this.position += step;
    console.log(this.name + ' перемещается вправо на ' + step + '. Позиция: ' + this.position);
  }
  move(distance) {
    if (distance < 0) {
      this.moveLeft(distance);
    } else {
      this.moveRight(distance);
    }
  }
  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }
  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }
  takeAttack(damage) {
    if (this.isAttackBlocked()) {
      console.log(this.name + ' блокирует удар оружием ' + this.weapon.name);
      this.weapon.takeDamage(damage);
      this.checkWeapon();
    } else if (this.dodged()) {
      console.log(this.name + ' уклоняется от удара!');
    } else {
      this.takeDamage(damage);
    }
  }
  checkWeapon() {
    if (this.weapon.isBroken()) {
      console.log('Оружие ' + this.weapon.name + ' у игрока ' + this.name + ' сломалось!');
      if (this.weapon instanceof Knife) {
        this.weapon = new Arm();
      } else if (!(this.weapon instanceof Arm)) {
        this.weapon = new Knife();
      }
      console.log(this.name + ' берёт новое оружие: ' + this.weapon.name);
    }
  }
  tryAttack(enemy) {
    let distance = Math.abs(this.position - enemy.position);
    if (distance === 0) {
      distance = 1;
    }
    if (this.weapon.range < distance) {
      console.log(this.name + ' пытается атаковать ' + enemy.name + ', но не достаёт.');
      return;
    }
    this.weapon.takeDamage(10 * this.getLuck());
    this.checkWeapon();
    let damage = this.getDamage(distance);
    if (this.position === enemy.position) {
      console.log(this.name + ' наносит сокрушительный двойной удар по ' + enemy.name + '!');
      enemy.position += 1;
      enemy.takeAttack(damage * 2);
    } else {
      console.log(this.name + ' атакует ' + enemy.name + ' оружием ' + this.weapon.name);
      enemy.takeAttack(damage);
    }
  }
  chooseEnemy(players) {
    let aliveEnemies = players.filter((player) => player !== this && !player.isDead());
    if (aliveEnemies.length === 0) {
      return null;
    }
    let targetEnemy = aliveEnemies[0];
    for (let i = 1; i < aliveEnemies.length; i += 1) {
      if (aliveEnemies[i].life < targetEnemy.life) {
        targetEnemy = aliveEnemies[i];
      }
    }
    return targetEnemy;
  }
  moveToEnemy(enemy) {
    if (!enemy) {
      return;
    }
    let distance = enemy.position - this.position;
    if (distance !== 0) {
      this.move(distance);
    }
  }
  turn(players) {
    if (this.isDead()) {
      return;
    }
    let enemy = this.chooseEnemy(players);
    if (!enemy) {
      return;
    }
    this.moveToEnemy(enemy);
    this.tryAttack(enemy);
  }
}
class Warrior extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 120;
    this.initLife = 120;
    this.speed = 2;
    this.description = 'Воин';
    this.weapon = new Sword();
  }
  takeDamage(damage) {
    if (this.life < this.initLife * 0.5 && this.getLuck() > 0.8 && this.magic > 0) {
      this.magic -= damage;
      if (this.magic < 0) {
        this.magic = 0;
      }
      console.log(this.name + ' поглощает урон маной. Осталось маны: ' + this.magic.toFixed(2));
    } else {
      super.takeDamage(damage);
    }
  }
}
class Archer extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.initLife = 80;
    this.magic = 35;
    this.initMagic = 35;
    this.attack = 5;
    this.agility = 10;
    this.description = 'Лучник';
    this.weapon = new Bow();
  }
  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }
    let weaponDamage = this.weapon.getDamage();
    let weaponRange = this.weapon.range;
    return (this.attack + weaponDamage) * this.getLuck() * distance / weaponRange;
  }
}
class Mage extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 70;
    this.initLife = 70;
    this.magic = 100;
    this.initMagic = 100;
    this.attack = 5;
    this.agility = 8;
    this.description = 'Маг';
    this.weapon = new Staff();
  }
  takeDamage(damage) {
    if (this.magic > this.initMagic * 0.5) {
      super.takeDamage(damage / 2);
      this.magic -= 12;
      if (this.magic < 0) {
        this.magic = 0;
      }
      console.log(this.name + ' защищается магическим щитом. Осталось маны: ' + this.magic);
    } else {
      super.takeDamage(damage);
    }
  }
}
class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name);
    this.life = 130;
    this.initLife = 130;
    this.attack = 15;
    this.luck = 20;
    this.description = 'Гном';
    this.weapon = new Axe();
    this.hitCount = 0;
  }
  takeDamage(damage) {
    this.hitCount += 1;
    let finalDamage = damage;
    if (this.hitCount % 6 === 0 && this.getLuck() > 0.5) {
      finalDamage = damage / 2;
      console.log(this.name + ' снижает урон шестого удара вдвое!');
    }
    super.takeDamage(finalDamage);
  }
}
class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name);
    this.life = 85;
    this.initLife = 85;
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.description = 'Арбалетчик';
    this.weapon = new LongBow();
  }
}
class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.initLife = 80;
    this.magic = 120;
    this.initMagic = 120;
    this.attack = 6;
    this.luck = 12;
    this.description = 'Демиург';
    this.weapon = new StormStaff();
  }
  getDamage(distance) {
    let baseDamage = super.getDamage(distance);
    if (this.magic > 0 && this.getLuck() > 0.6) {
      return baseDamage * 1.5;
    }
    return baseDamage;
  }
}
function play(players) {
  let round = 1;
  let alivePlayers = players.filter((player) => !player.isDead());
  while (alivePlayers.length > 1) {
    console.log('--- Раунд ' + round + ' ---');
    for (let i = 0; i < players.length; i += 1) {
      if (!players[i].isDead()) {
        players[i].turn(players);
      }
    }
    alivePlayers = players.filter((player) => !player.isDead());
    round += 1;
  }
  let winner = alivePlayers[0] || null;
  if (winner) {
    console.log('Победитель королевской битвы: ' + winner.description + ' ' + winner.name + '!');
  }
  return winner;
}