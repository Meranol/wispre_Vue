<template>
  <el-container class="chat-app">
    <!-- 左侧边栏 -->
    <el-aside :width="sidebarWidth" class="sidebar">
      <!-- 用户头像区 -->
      <div class="sidebar-user">
        <el-avatar :size="36" :src="currentUserAvatar" />
        <span class="sidebar-nickname">{{ currentUserNickname }}</span>
        <span class="icon-btn" @click="openNotices">
          🔔
          <span v-if="totalUnreadNotices > 0" class="notice-badge">{{ totalUnreadNotices }}</span>
        </span>
        <el-popover
          placement="bottom-end"
          :width="140"
          trigger="click"
        >
          <template #reference>
            <span class="icon-btn gear-btn">⚙</span>
          </template>
          <div class="settings-menu">
            <div class="settings-item" @click="logout">退出登录</div>
          </div>
        </el-popover>
      </div>

      <!-- Tab 切换栏 -->
      <div class="sidebar-tabs">
        <div
          class="tab-item"
          :class="{ active: activeTab === 'chat' }"
          @click="activeTab = 'chat'"
        >聊天</div>
        <div
          class="tab-item"
          :class="{ active: activeTab === 'group' }"
          @click="activeTab = 'group'"
        >群聊</div>
      </div>

      <!-- 搜索框 -->
      <el-input
        v-model="searchText"
        placeholder="搜索"
        clearable
        size="small"
        class="sidebar-search"
      />

      <!-- 聊天列表 -->
      <el-scrollbar v-if="activeTab === 'chat'" class="friend-scroll">
        <div
          v-for="item in filteredList"
          :key="item.id"
          class="friend-item"
          :class="{ active: activeFriend?.id === item.id }"
          @click="selectFriend(item)"
          @contextmenu.prevent="openFriendMenu($event, item)"
        >
          <div class="avatar-wrapper">
            <el-badge :value="item.unreadCount" :hidden="item.unreadCount === 0">
              <el-avatar :src="item.avatar" />
            </el-badge>
            <span class="online-dot" :class="{ online: item.online }"></span>
          </div>
          <div class="info">
            <div class="nickname">{{ item.nickname }}</div>
            <div class="bottom-line">{{ item.latestMsg || "" }}</div>
          </div>
        </div>
      </el-scrollbar>

      <!-- 群聊列表 -->
      <el-scrollbar v-else class="friend-scroll">
        <div
          v-for="item in filteredGroupList"
          :key="item.id"
          class="friend-item"
          :class="{ active: activeGroup?.id === item.id }"
          @click="selectGroup(item)"
        >
          <div class="avatar-wrapper">
            <el-badge :value="item.unreadCount" :hidden="item.unreadCount === 0">
              <el-avatar :src="item.avatar" />
            </el-badge>
          </div>
          <div class="info">
            <div class="nickname">{{ item.name }}</div>
            <div class="bottom-line">{{ item.latestMsg || "" }}</div>
          </div>
        </div>
        <div v-if="groupList.length === 0" class="empty-tip">暂无群聊</div>
      </el-scrollbar>

    </el-aside>

    <!-- 右侧聊天区 -->
    <el-container class="chat-right">
      <template v-if="activeFriend">
        <el-header class="chat-header">
          {{ activeFriend.nickname }}
        </el-header>

        <el-main class="chat-main">
          <el-scrollbar
            ref="messageScrollbarRef"
            class="message-scroll"
            @scroll="handleScroll"
          >
            <div class="message-inner">
              <div v-for="msg in messageList" :key="msg.uniqueKey">
                <!-- 日期分隔 -->
                <div v-if="msg.type === 'date'" class="date-divider">
                  {{ msg.date }}
                </div>
                <!-- 普通消息 -->
                <div
                  v-else
                  class="message-row"
                  :class="{ self: msg.sender === currentUserCode }"
                >
                  <el-avatar
                    v-if="msg.sender !== currentUserCode"
                    :size="msgAvatarSize"
                    :src="activeFriend.avatar"
                    class="msg-avatar"
                  />
                  <div class="bubble">
                    {{ msg.revoked ? "该消息已撤回" : msg.content }}
                  </div>
                  <el-avatar
                    v-if="msg.sender === currentUserCode"
                    :size="msgAvatarSize"
                    :src="currentUserAvatar"
                    class="msg-avatar"
                  />
                </div>
              </div>
            </div>
          </el-scrollbar>
        </el-main>

        <el-footer class="chat-input">
          <el-input
            v-model="inputText"
            placeholder="输入消息..."
            @keyup.enter="sendMessage"
          >
            <template #append>
              <el-button type="primary" @click="sendMessage">
                发送
              </el-button>
            </template>
          </el-input>
        </el-footer>
      </template>

      <div v-else class="chat-empty">
        <el-empty description="请选择好友开始聊天" />
      </div>
    </el-container>

    <!-- 通知弹窗 -->
    <el-dialog
      v-model="showNotices"
      title="好友通知"
      width="420px"
      :close-on-click-modal="true"
      center
    >
      <el-tabs v-model="noticeTab" stretch>
        <!-- 好友申请 -->
        <el-tab-pane label="好友申请" name="requests">
          <div v-if="noticeList.length === 0" class="notice-empty">暂无通知</div>
          <div v-else class="notice-list">
            <div
              v-for="item in noticeList"
              :key="item.id"
              class="notice-item"
            >
              <el-avatar :size="40" :src="item.avatar" />
              <div class="notice-body">
                <div class="notice-text">
                  <span class="notice-name">{{ item.name }}</span>
                  {{ item.text }}
                </div>
                <div class="notice-actions" v-if="item.status === 0">
                  <el-button size="small" type="success" @click="handleNotice(item, 'accept')">同意</el-button>
                  <el-button size="small" type="danger" @click="handleNotice(item, 'reject')">拒绝</el-button>
                </div>
                <div v-else class="notice-status">{{ item.status === 1 ? '已同意' : '已拒绝' }}</div>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 添加好友 -->
        <el-tab-pane label="添加好友" name="add">
          <div class="add-friend-form">
            <el-input
              v-model="addFriendForm.toUserCode"
              placeholder="对方用户编号"
              clearable
            />
            <el-input
              v-model="addFriendForm.remark"
              placeholder="验证信息"
              clearable
            />

            <!-- 查询到的用户信息 -->
            <div v-if="searchingUser" class="user-search-loading">查询中...</div>
            <div v-else-if="searchedUser" class="user-search-card">
              <el-avatar
                :size="48"
                :src="searchedUser.avatarUrl
                  ? `http://localhost:8089${searchedUser.avatarUrl}`
                  : 'http://localhost:8089/uploads/images/default.jpg'"
              />
              <div class="user-search-info">
                <div class="user-search-nickname">
                  {{ searchedUser.nickname || searchedUser.username }}
                </div>
                <div class="user-search-meta">编号：{{ searchedUser.publicId }}</div>
                <div class="user-search-meta" v-if="searchedUser.email">邮箱：{{ searchedUser.email }}</div>
              </div>
            </div>

            <el-button
              type="primary"
              :loading="sendingFriendRequest"
              @click="sendFriendRequest"
            >发送申请</el-button>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>

    <!-- 好友右键菜单 -->
    <div
      v-if="friendMenu.visible"
      class="friend-context-menu"
      :style="{ left: friendMenu.x + 'px', top: friendMenu.y + 'px' }"
      @click.stop
    >
      <div class="context-menu-item danger" @click="deleteFriend">删除好友</div>
    </div>
  </el-container>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from "vue";
import { Post } from "@/utils/httpUtil";
import { ElMessage, ElMessageBox } from "element-plus";
import { useRouter } from "vue-router";

const router = useRouter();
const currentUserCode = localStorage.getItem("userCode");
const currentUserAvatar = ref(
  localStorage.getItem("avatarUrl")
    ? `http://localhost:8089${localStorage.getItem("avatarUrl")}`
    : "http://localhost:8089/uploads/images/default.jpg"
);

/* ================= 响应式适配 ================= */
const windowWidth = ref(window.innerWidth);
function onResize() { windowWidth.value = window.innerWidth; }
const sidebarWidth = computed(() => {
  if (windowWidth.value < 600) return '80px';
  if (windowWidth.value < 900) return '200px';
  if (windowWidth.value < 1200) return '260px';
  return '300px';
});
const msgAvatarSize = computed(() => {
  if (windowWidth.value < 600) return 40;
  if (windowWidth.value < 900) return 50;
  return 56;
});

/* ================= 数据 ================= */
const activeTab = ref('chat'); // 'chat' | 'group'
const friendList = ref([]);
const groupList = ref([]); // 群聊列表
const activeFriend = ref(null);
const activeGroup = ref(null);
const searchText = ref("");
const currentUserNickname = localStorage.getItem("username") || "我";

const messageList = ref([]);
const messageScrollbarRef = ref(null);
const loadingHistory = ref(false);
const noMoreHistory = ref(false);
let lastId = null;

const inputText = ref("");

/* ================= 通知 ================= */
const showNotices = ref(false);
const noticeList = ref([]);
const totalUnreadNotices = computed(() => noticeList.value.filter((n) => n.status === 0).length);
const noticeTab = ref('requests'); // 'requests' | 'add'
const addFriendForm = ref({ toUserCode: '', remark: '' });
const sendingFriendRequest = ref(false);
const searchedUser = ref(null);
const searchingUser = ref(false);
let searchTimer = null;

/* 加载好友申请列表（展示别人发给我的全部申请：待处理 + 已处理） */
async function loadFriendRequestList() {
  try {
    const res = await Post("/friend/selectlist/list", {}, true, true);
    const list = Array.isArray(res) ? res : res.data;
    noticeList.value = list
      .filter((item) => item.toUserCode === currentUserCode)
      .map((item) => ({
        id: item.id,
        type: 'friend',
        fromUserCode: item.fromUserCode,
        name: item.fromUserCode,
        avatar: 'http://localhost:8089/uploads/images/default.jpg',
        text: item.remark ? `请求添加你为好友：${item.remark}` : '请求添加你为好友',
        status: item.status,
      }))
      .sort((a, b) => a.status - b.status || b.id - a.id);
  } catch (e) {
    // 错误已由拦截器提示
  }
}

/* 打开通知弹窗前刷新申请列表 */
async function openNotices() {
  noticeTab.value = 'requests';
  await loadFriendRequestList();
  showNotices.value = true;
}

/* 处理好友申请：同意 / 拒绝 */
async function handleNotice(item, action) {
  const status = action === 'accept' ? '1' : '2';
  try {
    await Post('/friend/request/process', {
      fromUserCode: item.fromUserCode,
      status,
    }, true, true);

    ElMessage.success(action === 'accept' ? '已同意好友申请' : '已拒绝好友申请');
    const target = noticeList.value.find((n) => n.id === item.id);
    if (target) target.status = Number(status);

    // 同意后好友列表会新增该好友，重新加载
    if (action === 'accept') {
      await loadFriendList();
    }
  } catch (e) {
    // 错误已由拦截器提示
  }
}

/* 发送好友申请 */
async function sendFriendRequest() {
  const toUserCode = addFriendForm.value.toUserCode.trim();
  const remark = addFriendForm.value.remark.trim();
  if (!toUserCode) {
    ElMessage.warning('请输入对方用户编号');
    return;
  }
  sendingFriendRequest.value = true;
  try {
    await Post('/FriendRequest/send', { toUserCode, remark }, true, true);
    ElMessage.success('好友申请已发送');
    addFriendForm.value = { toUserCode: '', remark: '' };
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    sendingFriendRequest.value = false;
  }
}

/* 输入好友编号后停顿 1 秒，查询对方基本信息 */
watch(
  () => addFriendForm.value.toUserCode,
  (val) => {
    clearTimeout(searchTimer);
    searchedUser.value = null;
    const code = (val || '').trim();
    if (!code) return;
    searchTimer = setTimeout(async () => {
      searchingUser.value = true;
      try {
        const res = await Post('/user/info', { publicId: code }, true, true);
        searchedUser.value = res || null;
      } catch (e) {
        searchedUser.value = null;
      } finally {
        searchingUser.value = false;
      }
    }, 1000);
  }
);

let onlineWs = null;
let chatWs = null;
let chatReady = false;
let pendingMessage = null; // 最近一条“乐观发送”的消息 { id, prevLatestMsg }，失败时撤回

/* ================= 退出 ================= */
function logout() {
  if (chatWs) chatWs.close();
  if (onlineWs) onlineWs.close();
  localStorage.removeItem("token"); // 仅清当前页面 token
  router.push("/login");
}

/* ================= 时间格式化 ================= */
function formatWechatTime(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");

  if (date.toDateString() === now.toDateString()) return `${h}:${m}`;

  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return `昨天 ${h}:${m}`;

  if (date.getFullYear() === now.getFullYear())
    return `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")} ${h}:${m}`;

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")} ${h}:${m}`;
}

/* ================= 插入消息并显示日期 ================= */
function insertMessagesWithWechatTime(messages, prepend = false) {
  if (!messages || messages.length === 0) return;
  const result = [];

  messages.forEach((msg, index) => {
    const currentTime = new Date(msg.createTime).getTime();
    let previousTime = null;

    if (prepend) {
      if (index === messages.length - 1) {
        const firstMsg = messageList.value.find(i => i.type === "message");
        if (firstMsg) previousTime = new Date(firstMsg.createTime).getTime();
      } else {
        previousTime = new Date(messages[index + 1].createTime).getTime();
      }
    } else {
      if (index === 0) {
        const lastMsg = [...messageList.value].reverse().find(i => i.type === "message");
        if (lastMsg) previousTime = new Date(lastMsg.createTime).getTime();
      } else {
        previousTime = new Date(messages[index - 1].createTime).getTime();
      }
    }

    let needShowTime = false;
    if (!previousTime) {
      needShowTime = true;
    } else {
      const prevDate = new Date(previousTime);
      const currDate = new Date(currentTime);
      const isSameDay = prevDate.toDateString() === currDate.toDateString();
      if (!isSameDay || Math.abs(currentTime - previousTime) >= 5 * 60 * 1000) {
        needShowTime = true;
      }
    }

    if (needShowTime) {
      result.push({
        type: "date",
        date: formatWechatTime(msg.createTime),
        uniqueKey: "time_" + msg.createTime + "_" + Math.random(),
      });
    }

    result.push({ ...msg, type: "message", uniqueKey: "msg_" + msg.id });
  });

  if (prepend) {
    messageList.value = [...result, ...messageList.value];
  } else {
    messageList.value = [...messageList.value, ...result];
  }
}

/* ================= 加载好友列表 ================= */
const loadFriendList = async () => {
  const res = await Post("/selectfriendlist/selectfriend", {}, true, true);
  if (res) {
    friendList.value = res.map((item) => ({
      id: item.friendCode,
      nickname: item.nickname,
      avatar: item.avatar
        ? `http://localhost:8089${item.avatar}`
        : "http://localhost:8089/uploads/images/default.jpg",
      latestMsg: item.latestMsg,
      unreadCount: item.unreadCount || 0,
      online: false,
    }));
  }
};

/* ================= 加载聊天记录 ================= */
async function loadChatHistory(prepend = false) {
  if (!activeFriend.value || loadingHistory.value || noMoreHistory.value) return;
  loadingHistory.value = true;

  try {
    const res = await Post("/selectchatmessage/chatmessagelist", {
      friendCode: activeFriend.value.id,
      lastId: prepend ? lastId : null,
      pageSize: 20,
    }, true, true);

    const list = Array.isArray(res) ? res : res.data;
    if (!list || list.length === 0) {
      noMoreHistory.value = true;
      return;
    }

    lastId = list[0].id;
    const sortedList = list.sort((a, b) => a.id - b.id);

    const wrap = messageScrollbarRef.value?.wrapRef;
    let oldHeight = 0;
    if (prepend && wrap) oldHeight = wrap.scrollHeight;

    insertMessagesWithWechatTime(sortedList, prepend);
    await nextTick();

    if (prepend && wrap) {
      wrap.scrollTop = wrap.scrollHeight - oldHeight;
    } else {
      scrollToBottom();
    }
  } finally {
    loadingHistory.value = false;
  }
}

/* ================= 滚动加载 ================= */
function handleScroll() {
  const wrap = messageScrollbarRef.value?.wrapRef;
  if (wrap && wrap.scrollTop <= 50) {
    loadChatHistory(true);
  }
}

/* ================= WebSocket 在线 ================= */
const connectOnlineSocket = () => {
  const token = localStorage.getItem("token");
  if (!token) return;

  onlineWs = new WebSocket(`ws://localhost:8089/ws/online?token=${token}`);

  onlineWs.onmessage = (event) => {
    const data = JSON.parse(event.data);
    const friendIndex = friendList.value.findIndex(f => f.id === data.userCode);
    if (friendIndex !== -1) {
      friendList.value[friendIndex].online = data.event === "ONLINE";
    }
  };
};

/* ================= WebSocket 聊天 ================= */
const connectChatSocket = () => {
  const token = localStorage.getItem("token");
  if (!token) return;

  chatWs = new WebSocket(`ws://localhost:8089/ws/chat?token=${token}`);

  chatWs.onopen = () => {
    chatReady = true;
    console.log("Chat WebSocket 已连接");
  };

  chatWs.onmessage = (event) => {
    let data;
    try {
      data = JSON.parse(event.data);
    } catch (e) {
      // 后端返回的非 JSON 文本（如 "消息格式错误" / "消息内容不合法"）
      if (typeof event.data === 'string' && event.data) {
        ElMessage.error(event.data);
      }
      return;
    }

    // 错误消息：拉黑/删除/登录过期/用户不存在等，后端统一用 { error: "..." } 返回
    if (data.error) {
      removeLastPendingMessage();
      ElMessage.error(data.error);
      return;
    }

    const friend = friendList.value.find(f => f.id === data.from);
    if (!friend) return;

    friend.latestMsg = data.msg;

    if (activeFriend.value && activeFriend.value.id === data.from) {
      insertMessagesWithWechatTime([{
        id: data.id || Date.now(),
        sender: data.from,
        content: data.msg,
        revoked: 0,
        createTime: new Date().toISOString(),
      }]);
      nextTick(scrollToBottom);
    } else {
      friend.unreadCount++;
    }
  };

  chatWs.onclose = () => { chatReady = false; };
  chatWs.onerror = () => { chatReady = false; };
};

/* ================= 发送消息 ================= */
function sendMessage() {
  if (!inputText.value.trim() || !activeFriend.value) return;
  if (!chatWs || chatWs.readyState !== WebSocket.OPEN) return;

  const content = inputText.value;
  const tempId = Date.now();
  chatWs.send(JSON.stringify({ to: activeFriend.value.id, msg: content }));

  insertMessagesWithWechatTime([{
    id: tempId,
    sender: currentUserCode,
    content,
    revoked: 0,
    createTime: new Date().toISOString(),
  }]);
  pendingMessage = { id: tempId, prevLatestMsg: activeFriend.value.latestMsg };

  activeFriend.value.latestMsg = content;
  inputText.value = "";
  scrollToBottom();
}

/* 发送失败（如拉黑/删除）时，撤回那条乐观插入的消息并还原侧边栏预览 */
function removeLastPendingMessage() {
  if (!pendingMessage) return;
  messageList.value = messageList.value.filter(
    (m) => m.uniqueKey !== "msg_" + pendingMessage.id
  );
  if (activeFriend.value) {
    activeFriend.value.latestMsg = pendingMessage.prevLatestMsg;
  }
  pendingMessage = null;
}

/* ================= 滚动到底 ================= */
function scrollToBottom() {
  const wrap = messageScrollbarRef.value?.wrapRef;
  if (wrap) wrap.scrollTop = wrap.scrollHeight;
}

/* ================= 选择好友 ================= */
async function selectFriend(friend) {
  activeFriend.value = friend;
  activeGroup.value = null;
  messageList.value = [];
  lastId = null;
  noMoreHistory.value = false;
  friend.unreadCount = 0;
  await loadChatHistory();
}

/* ================= 删除好友 ================= */
const friendMenu = ref({ visible: false, x: 0, y: 0, friend: null });

function openFriendMenu(e, friend) {
  friendMenu.value = { visible: true, x: e.clientX, y: e.clientY, friend };
}

function closeFriendMenu() {
  friendMenu.value.visible = false;
}

async function deleteFriend() {
  const friend = friendMenu.value.friend;
  closeFriendMenu();
  if (!friend) return;

  try {
    await ElMessageBox.confirm(
      `确定删除好友「${friend.nickname}」吗？`,
      '删除好友',
      { confirmButtonText: '删除', cancelButtonText: '取消', type: 'warning' }
    );
  } catch (e) {
    return; // 用户取消
  }

  try {
    await Post('/friend/delete', { friendCode: friend.id }, true, true);
    ElMessage.success('已删除好友');
    if (activeFriend.value && activeFriend.value.id === friend.id) {
      activeFriend.value = null;
      messageList.value = [];
    }
    friendList.value = friendList.value.filter(f => f.id !== friend.id);
  } catch (e) {
    // 错误已由拦截器提示
  }
}

/* ================= 搜索 ================= */
const filteredList = computed(() => {
  if (!searchText.value) return friendList.value;
  return friendList.value.filter(u => u.nickname.includes(searchText.value));
});
const filteredGroupList = computed(() => {
  if (!searchText.value) return groupList.value;
  return groupList.value.filter(g => g.name.includes(searchText.value));
});

/* ================= 选择群聊 ================= */
function selectGroup(group) {
  activeGroup.value = group;
  activeFriend.value = null;
  // TODO: 加载群聊消息
}

/* ================= 生命周期 ================= */
onMounted(async () => {
  window.addEventListener('resize', onResize);
  document.addEventListener('click', closeFriendMenu);
  await loadFriendList();
  await loadFriendRequestList();
  connectOnlineSocket();
  connectChatSocket();
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize);
  document.removeEventListener('click', closeFriendMenu);
  if (onlineWs) onlineWs.close();
  if (chatWs) chatWs.close();
  clearTimeout(searchTimer);
});
</script>

<style scoped>
.chat-app { height: 100vh; overflow: hidden; background: #f5f5f5; }

/* ========== 左侧边栏 ========== */
.sidebar {
  background: #fafafa;
  border-right: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
  transition: width 0.25s ease;
}

/* 用户头像区 */
.sidebar-user {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 12px;
  background: #fff;
}
.sidebar-nickname {
  flex: 1;
  font-size: 16px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.icon-btn {
  position: relative;
  font-size: 20px;
  cursor: pointer;
  opacity: 0.5;
  transition: opacity 0.2s;
  line-height: 1;
}
.icon-btn:hover { opacity: 1; }
.gear-btn { font-size: 20px; }

.notice-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 16px;
  height: 16px;
  line-height: 16px;
  font-size: 10px;
  text-align: center;
  color: #fff;
  background: #e74c3c;
  border-radius: 8px;
  padding: 0 4px;
}

/* 通知弹窗 */
.notice-empty {
  text-align: center;
  color: #bbb;
  padding: 40px 0;
}
.notice-list {
  max-height: 360px;
  overflow-y: auto;
}
.notice-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
  text-align: center;
}
.notice-item:last-child { border-bottom: none; }
.notice-body {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.notice-text {
  font-size: 14px;
  margin-bottom: 8px;
}
.notice-name {
  font-weight: 600;
  color: #333;
}
.notice-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
}
.notice-status {
  font-size: 13px;
  color: #999;
}
.add-friend-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 8px 0;
}
.user-search-loading {
  text-align: center;
  font-size: 13px;
  color: #999;
  padding: 8px 0;
}
.user-search-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: #f7f7f7;
  border-radius: 8px;
}
.user-search-info { flex: 1; overflow: hidden; }
.user-search-nickname {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}
.user-search-meta {
  font-size: 12px;
  color: #999;
  margin-top: 2px;
}

/* 设置弹出菜单 */
.settings-menu { padding: 4px 0; }
.settings-item {
  padding: 8px 12px;
  cursor: pointer;
  font-size: 14px;
  border-radius: 4px;
}
.settings-item:hover { background: #f0f0f0; color: #e74c3c; }

/* Tab 切换栏 */
.sidebar-tabs {
  display: flex;
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
}
.tab-item {
  flex: 1;
  text-align: center;
  padding: 10px 0;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  position: relative;
  transition: color 0.2s;
}
.tab-item.active {
  color: #07c160;
  font-weight: 600;
}
.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 24px;
  height: 3px;
  border-radius: 2px;
  background: #07c160;
}

/* 搜索框 */
.sidebar-search {
  padding: 8px 10px;
  background: #fff;
}

.friend-scroll { flex: 1; overflow: hidden; background: #fafafa; }

.friend-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  cursor: pointer;
  transition: background 0.15s;
}
.friend-item:hover { background: #ededed; }
.friend-item.active { background: #c9c9c9; }

.nickname { font-weight: 500; font-size: 15px; }
.bottom-line {
  font-size: 12px;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-top: 2px;
}

/* 空状态 */
.empty-tip {
  text-align: center;
  color: #bbb;
  font-size: 13px;
  padding: 40px 0;
}

/* ========== 右侧聊天区 ========== */
.chat-right { display: flex; flex-direction: column; height: 100%; overflow: hidden; }

.chat-header {
  height: 50px;
  min-height: 50px;
  border-bottom: 1px solid #eee;
  display: flex;
  align-items: center;
  padding: 0 15px;
  font-weight: bold;
  font-size: 16px;
  background: #fff;
}

.chat-main {
  flex: 1;
  background: #f5f7fa;
  overflow: hidden;
}
.message-scroll { height: 100%; }
.message-inner {
  padding: 12px 10px;
  display: flex;
  flex-direction: column;
}

.message-row {
  display: flex;
  align-items: flex-end;
  margin-bottom: 10px;
  gap: 4px;
}
.message-row.self { justify-content: flex-end; }

.bubble {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 14px;
  background: #fff;
  font-size: 17px;
  line-height: 1.6;
  word-break: break-word;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
}
.message-row.self .bubble { background: #409eff; color: #fff; }

.msg-avatar { flex-shrink: 0; }

.date-divider {
  text-align: center;
  font-size: 12px;
  color: #999;
  margin: 10px 0;
}

.chat-input {
  padding: 8px 10px;
  border-top: 1px solid #eee;
  background: #fff;
}
.chat-empty { flex: 1; display: flex; justify-content: center; align-items: center; }

.avatar-wrapper { position: relative; display: inline-block; flex-shrink: 0; }
.online-dot {
  position: absolute; bottom: 0; right: 0;
  width: 10px; height: 10px;
  border-radius: 50%;
  background: gray;
  border: 2px solid white;
}
.online-dot.online { background: green; }

.friend-context-menu {
  position: fixed;
  z-index: 3000;
  min-width: 120px;
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  padding: 4px 0;
}
.context-menu-item {
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
}
.context-menu-item:hover { background: #f5f5f5; }
.context-menu-item.danger { color: #e74c3c; }

/* 侧边栏收起时的信息隐藏 */
.sidebar .info { overflow: hidden; }
.sidebar .nickname,
.sidebar .bottom-line {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ========== 小屏适配 ========== */
@media (max-width: 900px) {
  .sidebar-user { padding: 12px 8px; }
  .sidebar-nickname { font-size: 14px; }
  .chat-header { height: 44px; min-height: 44px; font-size: 15px; }
  .bubble { max-width: 80%; font-size: 16px; padding: 10px 14px; }
  .chat-input { padding: 6px; }
  .friend-item { padding: 8px 8px; gap: 8px; }
  .nickname { font-size: 13px; }
  .tab-item { font-size: 13px; padding: 8px 0; }
}

@media (max-width: 600px) {
  .sidebar-user { padding: 10px 6px; }
  .sidebar-nickname { font-size: 13px; }
  .chat-header { height: 40px; min-height: 40px; font-size: 14px; padding: 0 10px; }
  .bubble { max-width: 85%; font-size: 15px; padding: 8px 12px; }
  .message-inner { padding: 8px 6px; }
  .message-row { margin-bottom: 8px; }
  .friend-item { padding: 6px 6px; gap: 6px; }
  .tab-item { font-size: 12px; padding: 7px 0; }
  .sidebar-search { padding: 4px 6px; }
}
</style>