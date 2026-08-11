<template>
  <div ref="wrapper" class="effect-wrapper">
    <canvas ref="canvasRef"></canvas>
    <div ref="flashRef" class="flash-layer"></div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from "vue";

const canvasRef = ref(null);
const flashRef = ref(null);
const wrapper = ref(null);

let animationId;

let shakePower = 2;
let burstPower = 0;
let burstTimer = null;

const baseSpeed = 1;

/* 你的代码文本 */
const fullCode = `RedPacket redPackets[MAX_RED_PACKETS];
int redPacketCount = 0;

UserAccount userAccounts[MAX_USERS];
int userCount = 0;

RedPacketRecord records[MAX_RECORDS];
int recordCount = 0;

// Utility functions
UserAccount* findUser(const char* userCode) {
    for (int i = 0; i < userCount; i++) {
        if (strcmp(userAccounts[i].userCode, userCode) == 0) return &userAccounts[i];
    }
    return NULL;
}

RedPacket* findRedPacket(long id) {
    for (int i = 0; i < redPacketCount; i++) {
        if (redPackets[i].id == id) return &redPackets[i];
    }
    return NULL;
}

int hasGrabbed(long redPacketId, const char* userCode) {
    for (int i = 0; i < recordCount; i++) {
        if (records[i].redPacketId == redPacketId && strcmp(records[i].userCode, userCode) == 0)
            return 1;
    }
    return 0;
}

// Calculate amount function
double calculateAmount(RedPacket* packet) {
    double amount = 0.0;
    if (packet->type == 1) {
        // normal red packet: equal division
        amount = packet->remainAmount / packet->remainCount;
    } else {
        // random red packet
        if (packet->remainCount == 1) {
            amount = packet->remainAmount;
        } else {
            double max = packet->remainAmount - (packet->remainCount - 1) * 0.01;
            double min = 0.01;
            double randVal = ((double)rand() / RAND_MAX) * (max - min) + min;
            amount = floor(randVal * 100) / 100.0; // keep 2 decimals
            if (amount > packet->remainAmount) amount = packet->remainAmount;
        }
    }
    return amount;
}

// Grab function
GrabRedPacketResponse grabRedPacket(long redPacketId, const char* userCode) {
    GrabRedPacketResponse resp = {0, 0.0, ""};

    RedPacket* packet = findRedPacket(redPacketId);
    if (!packet) {
        strcpy(resp.msg, "Red packet does not exist");
        return resp;
    }

    if (packet->remainCount <= 0 || packet->remainAmount <= 0) {
        strcpy(resp.msg, "Red packet is no longer valid");
        return resp;
    }

    if (hasGrabbed(redPacketId, userCode)) {
        strcpy(resp.msg, "You have already grabbed this red packet");
        return resp;
    }

    double amount = calculateAmount(packet);

    // Simulate optimistic locking
    packet->remainCount -= 1;
    packet->remainAmount -= amount;
    packet->version += 1;

    UserAccount* account = findUser(userCode);
    if (!account) {
        strcpy(resp.msg, "User account does not exist");
        return resp;
    }

    account->balance += amount;
    account->version += 1;

    // Record grab
    records[recordCount].redPacketId = redPacketId;
    strcpy(records[recordCount].userCode, userCode);
    records[recordCount].amount = amount;
    records[recordCount].createdAt = time(NULL);
    recordCount++;

    resp.success = 1;
    resp.amount = amount;
    strcpy(resp.msg, "Successfully grabbed the red packet");
    return resp;
}

// Send function
SendRedPacketResponse sendRedPacket(const char* userCode, double totalAmount, int totalCount, int type) {
    SendRedPacketResponse resp = {0, 0, ""};
    UserAccount* account = findUser(userCode);
    if (!account) {
        strcpy(resp.msg, "User account does not exist");
        return resp;
    }

    if (totalAmount <= 0) {
        strcpy(resp.msg, "Red packet amount must be greater than 0");
        return resp;
    }

    if (totalCount <= 0) {
        strcpy(resp.msg, "Red packet count must be greater than 0");
        return resp;
    }

    if (type == 2 && totalAmount < 0.01 * totalCount) {
        strcpy(resp.msg, "Each random red packet must be at least 0.01");
        return resp;
    }

    if (account->balance < totalAmount) {
        strcpy(resp.msg, "Insufficient balance to send red packet");
        return resp;
    }

    account->balance -= totalAmount;
    account->version += 1;

    // Create red packet
    RedPacket newPacket;
    newPacket.id = redPacketCount + 1;
    strcpy(newPacket.userCode, userCode);
    newPacket.totalAmount = totalAmount;
    newPacket.remainAmount = totalAmount;
    newPacket.totalCount = totalCount;
    newPacket.remainCount = totalCount;
    newPacket.type = type;
    newPacket.status = 1;
    newPacket.expireTime = time(NULL) + 10; // expire in 10 seconds
    newPacket.version = 0;

    redPackets[redPacketCount] = newPacket;
    redPacketCount++;

    resp.success = 1;
    resp.redPacketId = newPacket.id;
    strcpy(resp.msg, "Red packet sent successfully");

    return resp;
}

// Example usage
int main() {
    srand((unsigned int)time(NULL));

    // Add a sample user
    strcpy(userAccounts[0].userCode, "USER123");
    userAccounts[0].balance = 100.0;
    userAccounts[0].version = 0;
    userCount = 1;

    // Send a red packet
    SendRedPacketResponse sendResp = sendRedPacket("USER123", 10.0, 5, 2);
    printf("%s, id=%ld\n", sendResp.msg, sendResp.redPacketId);

    // Grab a red packet
    GrabRedPacketResponse grabResp = grabRedPacket(sendResp.redPacketId, "USER123");
    printf("%s, amount=%.2f\n", grabResp.msg, grabResp.amount);

    return 0;
}RedPacket redPackets[MAX_RED_PACKETS];
int redPacketCount = 0;

UserAccount userAccounts[MAX_USERS];
int userCount = 0;

RedPacketRecord records[MAX_RECORDS];
int recordCount = 0;

// Utility functions
UserAccount* findUser(const char* userCode) {
    for (int i = 0; i < userCount; i++) {
        if (strcmp(userAccounts[i].userCode, userCode) == 0) return &userAccounts[i];
    }
    return NULL;
}

RedPacket* findRedPacket(long id) {
    for (int i = 0; i < redPacketCount; i++) {
        if (redPackets[i].id == id) return &redPackets[i];
    }
    return NULL;
}

int hasGrabbed(long redPacketId, const char* userCode) {
    for (int i = 0; i < recordCount; i++) {
        if (records[i].redPacketId == redPacketId && strcmp(records[i].userCode, userCode) == 0)
            return 1;
    }
    return 0;
}

// Calculate amount function
double calculateAmount(RedPacket* packet) {
    double amount = 0.0;
    if (packet->type == 1) {
        // normal red packet: equal division
        amount = packet->remainAmount / packet->remainCount;
    } else {
        // random red packet
        if (packet->remainCount == 1) {
            amount = packet->remainAmount;
        } else {
            double max = packet->remainAmount - (packet->remainCount - 1) * 0.01;
            double min = 0.01;
            double randVal = ((double)rand() / RAND_MAX) * (max - min) + min;
            amount = floor(randVal * 100) / 100.0; // keep 2 decimals
            if (amount > packet->remainAmount) amount = packet->remainAmount;
        }
    }
    return amount;
}

// Grab function
GrabRedPacketResponse grabRedPacket(long redPacketId, const char* userCode) {
    GrabRedPacketResponse resp = {0, 0.0, ""};

    RedPacket* packet = findRedPacket(redPacketId);
    if (!packet) {
        strcpy(resp.msg, "Red packet does not exist");
        return resp;
    }

    if (packet->remainCount <= 0 || packet->remainAmount <= 0) {
        strcpy(resp.msg, "Red packet is no longer valid");
        return resp;
    }

    if (hasGrabbed(redPacketId, userCode)) {
        strcpy(resp.msg, "You have already grabbed this red packet");
        return resp;
    }

    double amount = calculateAmount(packet);

    // Simulate optimistic locking
    packet->remainCount -= 1;
    packet->remainAmount -= amount;
    packet->version += 1;

    UserAccount* account = findUser(userCode);
    if (!account) {
        strcpy(resp.msg, "User account does not exist");
        return resp;
    }

    account->balance += amount;
    account->version += 1;

    // Record grab
    records[recordCount].redPacketId = redPacketId;
    strcpy(records[recordCount].userCode, userCode);
    records[recordCount].amount = amount;
    records[recordCount].createdAt = time(NULL);
    recordCount++;

    resp.success = 1;
    resp.amount = amount;
    strcpy(resp.msg, "Successfully grabbed the red packet");
    return resp;
}

// Send function
SendRedPacketResponse sendRedPacket(const char* userCode, double totalAmount, int totalCount, int type) {
    SendRedPacketResponse resp = {0, 0, ""};
    UserAccount* account = findUser(userCode);
    if (!account) {
        strcpy(resp.msg, "User account does not exist");
        return resp;
    }

    if (totalAmount <= 0) {
        strcpy(resp.msg, "Red packet amount must be greater than 0");
        return resp;
    }

    if (totalCount <= 0) {
        strcpy(resp.msg, "Red packet count must be greater than 0");
        return resp;
    }

    if (type == 2 && totalAmount < 0.01 * totalCount) {
        strcpy(resp.msg, "Each random red packet must be at least 0.01");
        return resp;
    }

    if (account->balance < totalAmount) {
        strcpy(resp.msg, "Insufficient balance to send red packet");
        return resp;
    }

    account->balance -= totalAmount;
    account->version += 1;

    // Create red packet
    RedPacket newPacket;
    newPacket.id = redPacketCount + 1;
    strcpy(newPacket.userCode, userCode);
    newPacket.totalAmount = totalAmount;
    newPacket.remainAmount = totalAmount;
    newPacket.totalCount = totalCount;
    newPacket.remainCount = totalCount;
    newPacket.type = type;
    newPacket.status = 1;
    newPacket.expireTime = time(NULL) + 10; // expire in 10 seconds
    newPacket.version = 0;

    redPackets[redPacketCount] = newPacket;
    redPacketCount++;

    resp.success = 1;
    resp.redPacketId = newPacket.id;
    strcpy(resp.msg, "Red packet sent successfully");

    return resp;
}

// Example usage
int main() {
    srand((unsigned int)time(NULL));

    // Add a sample user
    strcpy(userAccounts[0].userCode, "USER123");
    userAccounts[0].balance = 100.0;
    userAccounts[0].version = 0;
    userCount = 1;

    // Send a red packet
    SendRedPacketResponse sendResp = sendRedPacket("USER123", 10.0, 5, 2);
    printf("%s, id=%ld\n", sendResp.msg, sendResp.redPacketId);

    // Grab a red packet
    GrabRedPacketResponse grabResp = grabRedPacket(sendResp.redPacketId, "USER123");
    printf("%s, amount=%.2f\n", grabResp.msg, grabResp.amount);

    return 0;
}`.repeat(30).split("\n");

let typedLines = [];
let currentLine = 0;
let currentChar = 0;

/* 💥 超级爆发 */
function triggerBurst() {
  burstPower = 2;          // 更猛
  shakePower = 5;          // 更大震动

  clearTimeout(burstTimer);
  burstTimer = setTimeout(() => {
    burstPower = 0;
    shakePower = 3;
  }, 900);                  // 持续更久
}

defineExpose({ triggerBurst });

onMounted(() => {
  const canvas = canvasRef.value;
  const ctx = canvas.getContext("2d");

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const fontSize = 15;
  const lineHeight = fontSize * 1.6;
  let offsetY = 0;

  function typeEffect() {
    if (currentLine >= fullCode.length) return;

    if (!typedLines[currentLine]) typedLines[currentLine] = "";

    let dynamicSpeed = baseSpeed + Math.floor(burstPower / 3);

    for (let i = 0; i < dynamicSpeed; i++) {
      if (currentChar < fullCode[currentLine].length) {
        typedLines[currentLine] += fullCode[currentLine][currentChar];
        currentChar++;
      } else {
        currentLine++;
        currentChar = 0;
        if (currentLine >= fullCode.length) break;
        if (!typedLines[currentLine]) typedLines[currentLine] = "";
      }
    }
  }

  function draw() {
    ctx.fillStyle = "rgba(0,0,0,0.15)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = fontSize + "px monospace";

    // 颜色随爆发变化
    ctx.fillStyle = burstPower > 0
      ? `rgb(255, ${Math.random()*80}, ${Math.random()*80})`
      : "#00ff88";

    for (let i = 0; i < typedLines.length; i++) {
      const y = i * lineHeight - offsetY + 80;
      if (y > -50 && y < canvas.height + 50) {
        ctx.fillText(typedLines[i], 40, y);
      }
    }

    typeEffect();
    offsetY += 0.6;

    /* 💥 暴力震动 */
    wrapper.value.style.transform =
      `translate(${Math.random()*shakePower - shakePower/2}px,
                 ${Math.random()*shakePower - shakePower/2}px)
       rotate(${Math.random()*shakePower/3 - shakePower/6}deg)`;

    /* 💥 模糊拉满 */
    wrapper.value.style.filter =
      `blur(${Math.random()*(2 + burstPower/10)}px)
       contrast(${1 + burstPower/40})
       brightness(${1 + burstPower/50})`;

    /* 💥 强烈闪光 */
    flashRef.value.style.opacity =
      Math.random()*(0.4 + burstPower/20);

    animationId = requestAnimationFrame(draw);
  }

  draw();
});

onUnmounted(() => cancelAnimationFrame(animationId));
</script>

<style scoped>
.effect-wrapper {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

canvas {
  width: 100%;
  height: 100%;
}

/* 💥 更暴力红光 */
.flash-layer {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle,
    rgba(255,0,0,0.9),
    rgba(255,0,0,0.5),
    transparent 60%);
  mix-blend-mode: screen;
  opacity: 0;
}
</style>