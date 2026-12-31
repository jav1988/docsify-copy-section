# docsify-copy-section

在 Docsify 正文的章节标题旁添加复制按钮。复制的是当前站点的完整章节地址，默认保留中文路径和锚点。

## 接入

1. 将 `docsify-copy-section.js` 放到网站根目录下的 `_plugs` 文件夹。
2. 在 `index.html` 的 `window.$docsify` 对象中加入下面的 `copySection` 配置。如果已有这个配置，直接修改即可。
3. 在页面底部、Docsify 主脚本之后引入插件。如果使用标题自动编号插件，将本插件放在它后面。只需引入一次。

```html
<script src="_plugs/docsify-copy-section.js"></script>
```

## 配置

```javascript
window.$docsify = {
    // 保留站点已有的其他配置
    copySection: {
        enabled: true,            // 是否启用章节链接复制
        showIcon: 'hover',        // hover 悬停显示（触屏常显），always 始终显示
        successText: '复制成功',  // 复制成功时的提示文字
        duration: 1800,           // 气泡停留时间，单位毫秒，填写正数
        showUrl: true,            // 气泡中显示实际复制的完整链接
        showTitle: false,         // 气泡中显示章节标题，不影响剪贴板内容
        preserveChinese: true,    // 保留链接中的中文，false 使用浏览器编码地址
        position: 'auto',         // auto 自动，right 右侧，top 上方，bottom 下方，空间不足时自动调整
        animation: true,          // 是否启用图标按压和气泡淡入淡出效果
        colors: {                       // 支持 #RGB 或 #RRGGBB，删除单项恢复默认
            icon: '#b83450',            // 浅色主题链接图标
            hover: '#fff0f2',           // 浅色主题图标底色
            darkIcon: '#ffafbb',        // 深色主题链接图标
            darkHover: '#462d39',       // 深色主题图标底色
            bubble: '#242936',          // 气泡和箭头底色
            text: '#ffffff',            // 成功提示文字
            detail: '#d4dbea',          // 章节标题和链接文字
            check: '#ffafbb'            // 成功对勾
        }
    },
}
```

## 自定义配色

只需在 `copySection.colors` 中填写要修改的颜色。例如，下面的配置只改变气泡底色和对勾颜色，其他颜色沿用默认值。

```javascript
colors: {
    bubble: '#182235',
    check: '#9ecaff'
}
```

颜色支持三位或六位十六进制值。省略或填写无效值时，该项恢复默认。页面的 `<html>` 带有 `data-color-scheme="dark"` 时，图标自动使用 `darkIcon` 和 `darkHover`。两种主题共用气泡配色。若改用浅色气泡，请同时设置深色的 `text`、`detail` 和 `check`。

## 常用调整

- 只显示成功提示时，将 `showUrl` 和 `showTitle` 都设为 `false`。
- 想同时核对章节和地址时，将两项都设为 `true`，并将 `duration` 调到 `3000`。
- `position` 为 `auto` 时优先放在图标右侧，空间不足时改到上方或下方。`right` 也会在空间不足时避让。
- `preserveChinese` 为 `true` 时，中文会还原为可读文字，空格、分隔符等原有的 ASCII 转义会保留。气泡内的链接与剪贴板一致。
- 配置只在加载时读取。修改后按 Ctrl+F5 强制刷新。
- 全文共用一个气泡。仅显示期间监听滚动和窗口大小变化，滚动时立即收起。设为 `animation: false` 可关闭过渡效果。

## 验证与兼容性

打开带有章节标题的文章，鼠标移到标题上，点击链接图标，粘贴到纯文本编辑器核对。例如 `https://example.com/#/数学公式?id=多行对齐公式`。将链接在新标签页打开，检查章节定位。分享时需使用接收者可以访问的站点地址。

插件采用 ES5 语法。新版浏览器优先使用 Clipboard API，缺少接口或写入失败时改用 `document.execCommand('copy')`。两者都失败时弹出手动复制框。旧版 Chrome 的实际支持情况还取决于站点和 Docsify 版本。
