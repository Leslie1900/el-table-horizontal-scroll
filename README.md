# @leslie1900/el-table-horizontal-scroll

一个专门为 Element Plus Table (Vue 3) 优化横向滚动条体验的自定义指令。

## 特性

- 🚀 **悬浮式滚动条**：当表格超出屏幕宽度且底部在视口外时，会在屏幕底部生成一个固定的横向滚动条，方便用户在任何位置进行横向滚动。
- 🖱️ **完美交互**：支持在悬浮滚动条上直接点击轨道进行平滑滚动、拖动滑块进行任意位置滚动，并与表格原生的横向滚动保持完美的双向同步。
- 🍃 **自动销毁**：自动监听容器大小变化与可见性变化，并在指令解绑时释放所有 DOM 节点与事件监听器，避免内存泄漏。
- 📦 **开箱即用**：支持 Vue 3 全局注册与局部导入。

## 安装

使用 npm 或 pnpm 安装：

```bash
npm install @leslie1900/el-table-horizontal-scroll
# 或者
pnpm add @leslie1900/el-table-horizontal-scroll
```

## 使用方式

### 1. 全局注册

在入口文件（例如 `main.ts` 或 `main.js`）中注册该插件：

```typescript
import { createApp } from 'vue'
import App from './App.vue'
import ElTableHorizontalScroll from '@leslie1900/el-table-horizontal-scroll'

const app = createApp(App)
app.use(ElTableHorizontalScroll)
app.mount('#app')
```

### 2. 局部注册

在单文件组件（SFC）中按需引入：

```vue
<script setup lang="ts">
import { tableHorizontalScrollDirective as vTableHorizontalScroll } from '@leslie1900/el-table-horizontal-scroll'
</script>

<template>
  <el-table v-table-horizontal-scroll ...>
    <!-- ... -->
  </el-table>
</template>
```

### 3. 指令配置选项

可以通过指令绑定的值来控制滚动条的显示行为：

- **鼠标悬浮显示（默认）**：
  ```html
  <el-table v-table-horizontal-scroll>...</el-table>
  <!-- 或者传入 'hover' -->
  <el-table v-table-horizontal-scroll="'hover'">...</el-table>
  ```
  在鼠标移入表格时显示滚动滑块，移出时隐藏。

- **始终显示**：
  ```html
  <el-table v-table-horizontal-scroll="'always'">...</el-table>
  ```
  只要表格存在横向滚动且底部处于视口下方，便一直显示悬浮滚动条。

- **禁用优化**：
  ```html
  <el-table v-table-horizontal-scroll="false">...</el-table>
  ```
  传入 `false` 可在特定场景下动态禁用该指令。

## 开源协议

[MIT LICENSE](LICENSE)
