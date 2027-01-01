# Sircatx Toolkit

English | [简体中文](#简体中文)

Find notes by title, property, or pinyin. Choose a homepage for each device, pin mobile shortcuts, and control how notes open. You can also copy inline code and keep an updated-time property on your notes.

Enable the plugin, then open **Settings → Sircatx Toolkit**. Requires Obsidian 1.13.0 or later.

## Find a note

- **Quick search** is on by default. Open it from the command palette or ribbon. It matches Markdown filenames and cached property names and values, including aliases. For Chinese titles and aliases, try full pinyin or initials. For example, type `gongdanzhushou` or `gdzs` to find 工单助手.
- **Search note contents on mobile** with Obsidian’s built-in Search. Under **Quick search**, enable **Open sidebar search from the mobile bottom search button**. Tap the bottom magnifying glass to open full-text search in the left sidebar. The plugin tries to focus the search field as the sidebar opens. Turn the option off to restore the default Quick switcher. This option is off by default and works independently of Quick search.

Quick search respects **Settings → Files and links → Excluded files**. Excluded notes stay hidden even when their aliases, properties, or pinyin match. Reopen Quick search after changing a rule.

Quick search skips note bodies, nested objects, and internal `position` metadata. It uses up to 200 characters per property value.

## Set up navigation

Choose a startup note for desktop and another for mobile. Leave either field blank to skip that device. **My homepage** returns to the configured note. On mobile, use **Add quick page** to create a separate shortcut for each favorite note.

**Select Files on mobile startup** is on by default. It selects the Files tab without expanding the sidebar. Returning from the background keeps the current tab. Turn it off under **Quick search** to keep your last sidebar selection.

## Lock Reading view

Right-click or long-press a folder and choose **Lock folder in reading view**. This puts the rule first and includes subfolders. Choose **Disable folder reading rule** to let other rules apply.

Choose a policy for each device. **Always use Reading view** and **Disable locking** take precedence over note settings and rules. With **Follow existing rules**, the plugin checks the note property first, then folder, tag, or property rules. The rule editor suggests existing values.

To lock one note, add this property to its frontmatter. You can also use `是` as the value or change the property name in settings.

```yaml
阅读模式: reading
```

## Copy code and track edits

- Click the clipboard icon after inline code in Reading view or Live Preview. Fenced code blocks are unchanged.
- After 30 seconds without edits, the plugin writes local time to `更新时间` if the note is still active. The format is `YYYY-MM-DD HH:mm`. You can rename the property or turn off tracking.
- By default, new Markdown notes receive this property automatically and the Properties panel protects it from manual edits. Both options can be disabled separately. Source mode still allows YAML edits.

## Manual installation

Copy `main.js`, `manifest.json`, and `styles.css` into `.obsidian/plugins/sircatx-toolkit/`. Reload the app, then enable **Sircatx Toolkit** under Community plugins.

## Development

```bash
npm install
npm run build
npm run lint
```

## License

MIT. The reading-mode lock implementation is derived from GOODJINC's View Mode Lock and retains the original license attribution. Third-party dependency notices are listed in `THIRD_PARTY_NOTICES.md`.

## 简体中文

按标题、属性或拼音查找笔记，为电脑和手机分别设置主页，给常用笔记添加手机快捷入口。还可以按规则锁定阅读模式、复制行内代码、自动记录更新时间。

需要 Obsidian 1.13.0 或更高版本。启用插件后，打开 **设置 → Sircatx Toolkit**。

### 查找笔记

- **按标题或属性查找**。从命令面板或功能区打开「快捷搜索」。输入文件名、属性名、属性值或别名即可查找 Markdown 笔记。中文标题和别名支持全拼和首字母，例如输入 `gongdanzhushou` 或 `gdzs` 查找「工单助手」。
- **在手机上搜正文**。进入「快捷搜索」设置，开启「移动端底部搜索按钮打开系统搜索」。点击底栏放大镜即可打开左侧栏的 Obsidian 内置全文搜索，插件会尝试将光标移入搜索框。关闭后恢复「切换或创建文件」。此选项默认关闭，独立于「启用快捷搜索」。

快捷搜索沿用 **设置 → 文件与链接 → 排除文件** 中的规则。即使标题、别名、属性或拼音匹配，被排除的笔记也不会显示。修改规则后重新打开快捷搜索即可，无需在插件中重复设置。

快捷搜索默认开启，只读取文件名和缓存的属性，每个属性值最多取前 200 个字符，跳过正文、嵌套对象和内部字段 `position`。

### 主页与手机导航

分别选择桌面端和移动端的启动主页，留空的设备会跳过自动打开。点击「我的主页」可随时回到该设备的主页。用「添加快捷页面」为常用笔记创建独立的手机功能区按钮，不影响桌面端。

「移动端冷启动时选中文件列表」默认开启。仅冷启动时选中左侧栏的文件列表，不展开侧栏。从后台返回时保留当前标签。想保留上次选中的面板，可在「快捷搜索」设置中关闭此项。

### 阅读模式锁定

右键或长按文件夹，选择 **锁定文件夹为阅读模式**，规则会放在列表首位，包含子文件夹。再次从菜单停用该规则后，其他规则仍然生效。

桌面端和移动端可以分别设置。设备上的强制阅读或禁用锁定优先级最高。按规则执行时，先检查单篇笔记属性，再匹配文件夹、标签或属性规则。编辑规则时会提示已有选项。

要锁定单篇笔记，在笔记属性里添加以下内容。属性值也可填 `是`，属性名可在设置中修改。

```yaml
阅读模式: reading
```

### 复制代码与记录更新时间

- 在阅读视图或实时预览中，点击行内代码后的剪贴板图标即可复制。多行围栏代码块保持原样。
- 停止编辑 30 秒后，如果当前仍打开这篇笔记，插件会将本地时间写入 `更新时间`，格式为 `YYYY-MM-DD HH:mm`。可修改属性名或关闭自动更新。
- 默认给新建的 Markdown 笔记添加该属性，并在属性面板中设为只读。两项设置可分别关闭，源码模式下仍可编辑 YAML。
