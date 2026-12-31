(function () {
    var config = window.$docsify.copySection || {}
    if (config.enabled === false) return
    var duration = Number(config.duration)
    if (!(duration > 0 && isFinite(duration))) duration = 1800
    var style = document.createElement('style')
    style.textContent = [
        '.markdown-section button.copy-section{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;width:30px;height:30px;margin-left:6px;padding:0;border:0;border-radius:7px;background:transparent;color:#298866;color:var(--theme-color,#298866);cursor:pointer;opacity:0}',
        '.markdown-section *:hover>button.copy-section,.markdown-section button.copy-section:focus{opacity:1;background:rgba(64,160,139,.13)}',
        '.section-copy-status{position:fixed;display:flex;align-items:flex-start;top:0;left:0;box-sizing:border-box;width:auto;max-width:360px;opacity:0;transition:opacity 110ms cubic-bezier(.55,0,1,.45);z-index:99999;background:#183b36;color:#f7fffc;padding:8px 14px 8px 10px;border-radius:12px;box-shadow:0 2px 4px rgba(9,45,37,.12),0 6px 16px rgba(9,45,37,.16);font:500 13px/20px "Microsoft YaHei",sans-serif;letter-spacing:normal;pointer-events:none}',
        '.section-copy-status small{display:block;margin-top:3px;color:#c2eee1;font:13px/1.5 "Microsoft YaHei",sans-serif;word-break:break-all}',
        '.section-copy-status i{position:absolute;z-index:0;width:8px;height:8px;background:inherit;transform:rotate(45deg)}',
        '.section-copy-status b{position:relative;z-index:1;flex:none;width:18px;height:18px;margin:2px 8px 0 0;border-radius:50%;background:#80ebbf}',
        '.section-copy-status span{position:relative;z-index:1;display:block;flex:1 1 auto;min-width:0;white-space:normal;word-wrap:break-word;padding:0 2px;font:normal 14px/1.6 "Microsoft YaHei","PingFang SC",sans-serif;color:#fff}',
        '.section-copy-status b:before{content:"";display:block;width:8px;height:4px;border:solid #124538;border-width:0 0 2px 2px;transform:translate(4px,5px) rotate(-45deg)}',
        '.section-copy-status.visible{opacity:1;transition:opacity 150ms cubic-bezier(.23,1,.32,1)}',
        '.markdown-section button.copy-section{transition:opacity 120ms ease-out,transform 229ms cubic-bezier(.23,1,.32,1)}',
        '.markdown-section button.copy-section:active{transform:scale(.97);transition-duration:60ms}',
        '@media(prefers-reduced-motion:reduce){.markdown-section button.copy-section:active{transform:none}}',
        '@media (hover:none) and (pointer:coarse){.markdown-section button.copy-section{opacity:.65}}',
        '@media print{.markdown-section button.copy-section{display:none}}'
    ].join('')
    if (config.showIcon === 'always') style.textContent += '.markdown-section button.copy-section{opacity:1}'
    if (config.animation === false) {
        style.textContent += '.section-copy-status,.section-copy-status.visible,.markdown-section button.copy-section,.markdown-section button.copy-section:active{transition:none;transform:none}'
    }
    document.head.appendChild(style)
    var status = document.createElement('div')
    status.setAttribute('role', 'status')
    status.className = 'section-copy-status'
    status.innerHTML = '<i aria-hidden="true"></i><b aria-hidden="true"></b><span></span>'
    var arrow = status.firstChild
    document.body.appendChild(status)
    var timer
    function hide() { status.classList.remove('visible') }
    window.addEventListener('scroll', hide, true)
    window.addEventListener('resize', hide)
    function show(button, url, title) {
        if (!document.body.contains(button)) return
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
        var zoom = button.getBoundingClientRect().width / button.offsetWidth || 1
        status.style.maxWidth = Math.min(360, (document.documentElement.clientWidth - 20) / zoom) + 'px'
        var rect = button.getBoundingClientRect()
        var bounds = status.getBoundingClientRect()
        var width = bounds.width
        var height = bounds.height
        var scale = width / status.offsetWidth || 1
        var limit = document.documentElement.clientWidth - width - 8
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
