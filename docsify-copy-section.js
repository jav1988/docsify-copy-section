(function () {
    var config = window.$docsify.copySection || {}
    if (config.enabled === false) return
    var duration = Number(config.duration)
    if (!(duration > 0 && isFinite(duration))) duration = 1800
    // 只接受十六进制色值，启动时生成一次样式，兼容不支持 CSS 变量的浏览器。
    var colors = config.colors || {}
    function color(key, fallback) {
        var value = colors[key]
        return typeof value === 'string' && /^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(value) ? value : fallback
    }
    var icon = color('icon', '#b83450')
    var hover = color('hover', '#fff0f2')
    var darkIcon = color('darkIcon', '#ffafbb')
    var darkHover = color('darkHover', '#462d39')
    var surface = color('bubble', '#242936')
    var text = color('text', '#ffffff')
    var detailColor = color('detail', '#d4dbea')
    var check = color('check', '#ffafbb')
    var style = document.createElement('style')
    var buttonRule = '.markdown-section button.copy-section'
    var dark = 'html[data-color-scheme="dark"] '
    var mouse = !window.matchMedia || window.matchMedia('(hover:hover)').matches ||
        !window.matchMedia('(hover:none)').matches
    style.textContent = [
        buttonRule + '{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;width:30px;height:30px;margin-left:6px;padding:0;border:0;border-radius:9px;cursor:pointer;-webkit-tap-highlight-color:transparent;background:' + hover + ';color:' + icon + ';opacity:' + (config.showIcon === 'always' || !mouse ? 1 : 0) + '}',
        dark + buttonRule + '{background:' + darkHover + ';color:' + darkIcon + '}',
        mouse ? '.markdown-section :hover>button.copy-section{opacity:1}' : '',
        buttonRule + ':focus{opacity:1;outline:2px solid currentColor;outline-offset:2px}',
        '.section-copy-status{position:fixed;display:flex;align-items:flex-start;top:0;left:0;box-sizing:border-box;max-width:410px;opacity:0;z-index:99999;background:' + surface + ';color:' + text + ';padding:10px 14px 10px 12px;border-radius:12px;box-shadow:0 1px 3px rgba(0,0,0,.13),0 6px 18px rgba(0,0,0,.15);letter-spacing:normal;pointer-events:none}',
        '.section-copy-status small{display:block;margin-top:3px;color:' + detailColor + ';font:13px/1.55 "Microsoft YaHei",sans-serif;word-break:break-all}',
        '.section-copy-status i{position:absolute;width:8px;height:8px;background:inherit;transform:rotate(45deg)}',
        '.section-copy-status svg{flex:none;margin:2px 9px 0 0;color:' + check + '}',
        '.section-copy-status span{position:relative;flex:1 1 auto;min-width:0;white-space:normal;word-wrap:break-word;font:500 14px/22px "Microsoft YaHei","PingFang SC",sans-serif;color:inherit}',
        '.section-copy-status.visible{opacity:1}',
        '@media print{.markdown-section button.copy-section,.section-copy-status{display:none}}'
    ].join('')
    if (config.animation !== false) {
        style.textContent += '.section-copy-status{transition:opacity 100ms ease-in}.section-copy-status.visible{transition:opacity 150ms ease-out}' +
            buttonRule + '{transition:opacity 120ms ease-out,transform 160ms ease-out}' +
            buttonRule + ':active{transform:scale(.97);transition-duration:60ms}' +
            '@media(prefers-reduced-motion:reduce){' + buttonRule + ':active{transform:none}}'
    }
    document.head.appendChild(style)
    var status = document.createElement('div')
    status.setAttribute('role', 'status')
    status.className = 'section-copy-status'
    status.innerHTML = '<i aria-hidden="true"></i><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="9" cy="9" r="8"/><path d="M5.4 9l2.4 2.5 4.9-5" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span>'
    var arrow = status.firstChild
    document.body.appendChild(status)
    var timer
    function hide() {
        clearTimeout(timer)
        status.classList.remove('visible')
        window.removeEventListener('scroll', hide, true)
        window.removeEventListener('resize', hide)
    }
    function show(button, url, title) {
        if (!document.body.contains(button)) return
        var rect = button.getBoundingClientRect()
        var zoom = rect.width / button.offsetWidth || 1
        var viewport = document.documentElement.clientWidth
        var message = status.lastChild
        message.textContent = typeof config.successText === 'string' ? config.successText : '复制成功'
        function detail(text) {
            var line = document.createElement('small')
            line.textContent = text
            message.appendChild(line)
        }
        if (config.showTitle) detail(title)
        if (config.showUrl !== false) detail(url)
        // 固定测量起点，避免上一次气泡位置影响本次换行。
        status.style.left = '0px'
        status.style.top = '0px'
        status.style.maxWidth = Math.min(410, (viewport - 20) / zoom) + 'px'
        var bounds = status.getBoundingClientRect()
        var width = bounds.width
        var height = bounds.height
        var scale = width / status.offsetWidth || 1
        var limit = viewport - width - 8
        var x = rect.right + 10
        var y = (rect.top + rect.bottom - height) / 2
        arrow.style.cssText = 'left:-4px;top:50%;margin-top:-4px'
        if (x > limit || config.position === 'top' || config.position === 'bottom' ||
            y < 8 || y + height > innerHeight - 8) {
            x = Math.max(8, Math.min(limit, (rect.left + rect.right - width) / 2))
            var fitsAbove = rect.top >= height + 18
            var fitsBelow = innerHeight - rect.bottom >= height + 18
            var above = fitsAbove ? (config.position !== 'bottom' || !fitsBelow) :
                (!fitsBelow && rect.top > innerHeight - rect.bottom)
            y = above ? rect.top - height - 10 : rect.bottom + 10
            var offset = Math.max(10, Math.min(status.offsetWidth - 18, ((rect.left + rect.right) / 2 - x) / scale - 4))
            arrow.style.cssText = 'left:' + offset + 'px;' + (above ? 'bottom' : 'top') + ':-4px'
        }
        status.style.left = Math.round(x) / scale + 'px'
        status.style.top = Math.max(8, Math.min(innerHeight - height - 8, Math.round(y))) / scale + 'px'
        status.classList.add('visible')
        clearTimeout(timer)
        window.addEventListener('scroll', hide, true)
        window.addEventListener('resize', hide)
        timer = setTimeout(hide, duration)
    }

    function copy(url, button, title) {
        function success() { show(button, url, title) }
        // Decode UTF-8 characters only. Preserve escaped spaces and URL delimiters.
        if (config.preserveChinese !== false) url = url.replace(/(?:%[89a-f][0-9a-f])+/gi, function (bytes) {
            try { return decodeURIComponent(bytes) } catch (_) { return bytes }
        })
        function fallback() {
            var input = document.createElement('textarea')
            input.style.cssText = 'position:fixed;top:0;opacity:0'
            input.value = url
            var previous = document.activeElement
            document.body.appendChild(input)
            input.focus()
            input.select()
            var ok = false
            try { ok = document.execCommand('copy') } catch (_) {}
            document.body.removeChild(input)
            if (previous) previous.focus()
            if (ok) success()
            else window.prompt('请手动复制章节链接', url)
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            try { navigator.clipboard.writeText(url).then(success, fallback) } catch (_) { fallback() }
        } else fallback()
    }

    function install(hook) {
        hook.doneEach(function () {
            hide()
            var links = document.querySelectorAll('.markdown-section a.anchor[data-id]')
            Array.prototype.forEach.call(links, function (link) {
                var heading = link.parentElement
                if (!/^H[1-6]$/.test(heading.tagName) || heading.querySelector('.copy-section')) return
                var button = document.createElement('button')
                button.type = 'button'
                button.className = 'copy-section'
                button.title = '复制章节链接'
                button.setAttribute('aria-label', button.title + ' · ' + link.textContent.trim())
                button.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.8 1.8M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.8-1.8"/></svg>'
                // Keep mouse clicks from leaving the hover control focused.
                button.onmousedown = function (event) { event.preventDefault() }
                button.onclick = function (event) {
                    event.stopPropagation()
                    copy(link.href, button, link.textContent.trim())
                }
                heading.appendChild(button)
            })
        })
    }
    window.$docsify.plugins = (window.$docsify.plugins || []).concat(install)
})()
