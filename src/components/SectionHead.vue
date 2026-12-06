<script setup>
/**
 * 统一区块标题条：编号 + 图标 + 主标题 + 一句副标题 + 延伸细线。
 * 用 tone 切换主题色（与全局设计系统一致），让正文七大区块一眼可分。
 */
defineProps({
  num: { type: String, default: '00' },
  icon: { type: String, default: '◆' },
  title: { type: String, required: true },
  sub: { type: String, default: '' },
  tone: {
    type: String,
    default: 'primary', // primary | accent | green | gold
    validator: (v) => ['primary', 'accent', 'green', 'gold'].includes(v),
  },
})
</script>

<template>
  <div class="sh" :class="`sh-${tone}`">
    <span class="sh-num mono" aria-hidden="true">{{ num }}</span>
    <span class="sh-icon" aria-hidden="true">{{ icon }}</span>
    <div class="sh-text">
      <h3 class="sh-title">{{ title }}</h3>
      <p v-if="sub" class="sh-sub">{{ sub }}</p>
    </div>
    <span class="sh-line" aria-hidden="true"></span>
  </div>
</template>

<style scoped>
.sh {
  --sh-c: var(--primary);
  --sh-bg: var(--primary-tint);
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 15px;
  padding-left: 12px;
  border-left: 3px solid var(--sh-c);
}
.sh-accent { --sh-c: var(--accent); --sh-bg: var(--accent-tint); }
.sh-green  { --sh-c: var(--green);  --sh-bg: var(--green-tint); }
.sh-gold   { --sh-c: var(--gold);   --sh-bg: #f5edd8; }

.sh-num {
  flex: none;
  width: 30px; height: 30px;
  border-radius: 9px;
  display: grid; place-items: center;
  background: var(--sh-c);
  color: #fff;
  font-size: 11px; font-weight: 700; letter-spacing: .02em;
  box-shadow: 0 3px 9px rgba(46, 44, 38, .16);
}
.sh-icon {
  flex: none;
  width: 30px; height: 30px;
  border-radius: 9px;
  display: grid; place-items: center;
  background: var(--sh-bg);
  color: var(--sh-c);
  font-size: 15px;
  font-family: var(--serif);
}
.sh-text { min-width: 0; }
.sh-title {
  font-family: var(--serif);
  font-size: 17px; font-weight: 700;
  color: var(--ink);
  line-height: 1.3;
  letter-spacing: .01em;
}
.sh-sub {
  margin-top: 2px;
  font-size: 11.5px;
  color: var(--ink-3);
  line-height: 1.5;
}
.sh-line {
  flex: 1;
  min-width: 14px;
  height: 1px;
  align-self: center;
  margin-left: 4px;
  background: linear-gradient(90deg, var(--sh-c), transparent);
  opacity: .45;
}

@media (max-width: 640px) {
  .sh { gap: 8px; padding-left: 10px; }
  .sh-num, .sh-icon { width: 27px; height: 27px; border-radius: 8px; }
  .sh-title { font-size: 15.5px; }
  .sh-sub { font-size: 11px; }
}
</style>
