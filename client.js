window.__ModuleLoader__.load({
  id: 'dsh-skill-vault',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'dsh-skill-vault-ui'
    const OUTPUT_KEY = 'skill-vault.outputRoot'
    const CSS = ".dsv-root,.dsv-main{--dsv-ink:#1b2b44;--dsv-ink-soft:#5c6f8c;--dsv-ink-faint:#8aa0c0;--dsv-blue:#2f6fed;--dsv-blue-deep:#1f4fae;--dsv-blue-soft:#e9f2ff;--dsv-blue-softer:#f5f9ff;--dsv-line:#d3e1f6;--dsv-line-strong:#9fc0f2;--dsv-white:#ffffff;--dsv-page:#edf4ff;color:var(--dsv-ink);font-size:13px;line-height:20px}\n.dsv-root{display:flex;flex-direction:column;gap:14px;background:var(--dsv-blue-softer);border:1px solid var(--dsv-line);border-radius:14px;padding:16px;box-sizing:border-box}\n.dsv-main{display:flex;flex-direction:column;height:100%;width:100%;box-sizing:border-box;overflow:hidden;background:var(--dsv-page)}\n.dsv-main .dsv-top,.dsv-main .dsv-scroll,.dsv-main .dsv-bottom{padding-left:max(24px,calc((100% - 960px) / 2));padding-right:max(24px,calc((100% - 960px) / 2))}\n.dsv-top{flex:none}\n.dsv-root .dsv-top{padding-bottom:2px}\n.dsv-main .dsv-top{padding-top:22px;padding-bottom:14px;background:var(--dsv-white);border-bottom:1px solid var(--dsv-line)}\n.dsv-scroll{display:flex;flex-direction:column;gap:12px}\n.dsv-main .dsv-scroll{flex:1;min-height:0;overflow-y:auto;padding-top:16px;padding-bottom:18px;background:var(--dsv-page);scrollbar-color:#b9d2f5 transparent}\n.dsv-bottom{display:flex;flex-direction:column;gap:8px}\n.dsv-main .dsv-bottom{flex:none;padding-top:12px;padding-bottom:16px;background:var(--dsv-white);border-top:1px solid var(--dsv-line);box-shadow:0 -4px 14px rgba(47,111,237,.07)}\n.dsv-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}\n.dsv-title{margin:0;font-size:18px;font-weight:600;line-height:26px;color:var(--dsv-blue-deep)}\n.dsv-intro{margin:6px 0 0;color:var(--dsv-ink-soft);max-width:680px}\n.dsv-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.dsv-btn{appearance:none;border:1px solid var(--dsv-line-strong);background:var(--dsv-white);color:var(--dsv-blue-deep);border-radius:var(--dsw-radius-md,8px);padding:5px 12px;font-size:12.5px;line-height:20px;cursor:pointer;font-family:inherit}\n.dsv-btn:hover{background:var(--dsv-blue-soft)}\n.dsv-btn:disabled{opacity:.5;cursor:default}\n.dsv-btn-primary{background:var(--dsv-blue);border-color:var(--dsv-blue);color:#ffffff}\n.dsv-btn-primary:hover{background:var(--dsv-blue-deep);border-color:var(--dsv-blue-deep)}\n.dsv-btn-send{padding:8px 20px;font-size:13px;font-weight:600;border-radius:var(--dsw-radius-md,8px)}\n.dsv-list{display:flex;flex-direction:column;gap:8px}\n.dsv-list-title{margin:0;font-size:12px;color:var(--dsv-ink-soft)}\n.dsv-skills{display:flex;flex-direction:column;gap:8px}\n.dsv-row{border:1px solid var(--dsv-line);border-radius:10px;background:var(--dsv-white);overflow:hidden}\n.dsv-row-selected{border-color:var(--dsv-blue);box-shadow:0 0 0 1px rgba(47,111,237,.35)}\n.dsv-row-head{display:flex;align-items:center;gap:10px;padding:8px 10px 8px 12px;background:var(--dsv-white)}\n.dsv-row-selected .dsv-row-head{background:var(--dsv-blue-soft)}\n.dsv-row-select{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;cursor:pointer;outline:none;padding:2px 4px;border-radius:8px}\n.dsv-row-select:hover{background:rgba(47,111,237,.08)}\n.dsv-row-select:focus-visible{box-shadow:inset 0 0 0 2px var(--dsv-blue)}\n.dsv-row-title{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.dsv-summary{margin:0;color:var(--dsv-ink-soft);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.dsv-detail-btn{flex:none;display:inline-flex;align-items:center;gap:4px;border:1px solid var(--dsv-line-strong);background:var(--dsv-white);color:var(--dsv-blue-deep);border-radius:999px;padding:3px 10px;font-size:12px;line-height:18px;cursor:pointer;font-family:inherit}\n.dsv-detail-btn:hover{background:var(--dsv-blue-soft)}\n.dsv-detail-btn-open{background:var(--dsv-blue);border-color:var(--dsv-blue);color:#ffffff}\n.dsv-detail-btn-open:hover{background:var(--dsv-blue-deep)}\n.dsv-chevron{flex:none;font-size:11px;line-height:1;transition:transform .15s ease}\n.dsv-chevron-open{transform:rotate(90deg)}\n.dsv-detail{display:flex;flex-direction:column;gap:8px;padding:10px 14px 12px;border-top:1px solid var(--dsv-line);background:var(--dsv-white)}\n.dsv-row-selected .dsv-detail{background:var(--dsv-blue-softer)}\n.dsv-name{font-family:ui-monospace,SFMono-Regular,Consolas,'Liberation Mono',monospace;font-size:12.5px;padding:1px 6px;border-radius:var(--dsw-radius-xs,4px);background:#eaf2ff;color:var(--dsv-blue-deep);border:1px solid var(--dsv-line)}\n.dsv-badge{font-size:11px;line-height:18px;padding:0 7px;border-radius:999px;border:1px solid var(--dsv-line);background:var(--dsv-blue-softer);color:var(--dsv-ink-soft)}\n.dsv-badge-index{color:var(--dsv-blue);border-color:var(--dsv-line-strong);background:var(--dsv-blue-soft)}\n.dsv-badge-selected{color:#ffffff;border-color:var(--dsv-blue);background:var(--dsv-blue)}\n.dsv-desc{margin:0;color:var(--dsv-ink)}\n.dsv-when{margin:0;color:var(--dsv-ink-soft);font-size:12px}\n.dsv-detail-actions{display:flex;gap:8px;flex-wrap:wrap}\n.dsv-composer{display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px;border:1px solid var(--dsv-line-strong);border-radius:12px;background:var(--dsv-white);box-shadow:0 4px 14px rgba(47,111,237,.09)}\n.dsv-field{display:flex;flex-direction:column;gap:4px}\n.dsv-label{font-size:12px;color:var(--dsv-ink-soft)}\n.dsv-input{width:100%;box-sizing:border-box;border:1px solid var(--dsv-line);border-radius:8px;background:var(--dsv-blue-softer);color:var(--dsv-ink);padding:7px 10px;font-family:inherit;font-size:12.5px;line-height:20px;outline:none}\n.dsv-textarea{width:100%;min-height:84px;box-sizing:border-box;resize:vertical;border:1px solid var(--dsv-line);border-radius:8px;background:var(--dsv-blue-softer);color:var(--dsv-ink);padding:10px 12px;font-family:inherit;font-size:14px;line-height:22px;outline:none}\n.dsv-input::placeholder,.dsv-textarea::placeholder{color:var(--dsv-ink-faint)}\n.dsv-input:focus,.dsv-textarea:focus{border-color:var(--dsv-blue);background:var(--dsv-white)}\n.dsv-composer-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}\n.dsv-hint{margin:0;font-size:12px;color:var(--dsv-ink-soft)}\n.dsv-selected{font-size:12px;color:var(--dsv-ink-soft)}\n.dsv-selected code{font-family:ui-monospace,SFMono-Regular,Consolas,'Liberation Mono',monospace;color:var(--dsv-blue-deep)}\n.dsv-note{border:1px dashed var(--dsv-line-strong);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;background:var(--dsv-white)}\n.dsv-note-title{margin:0;font-size:13px;font-weight:600;color:var(--dsv-blue-deep)}\n.dsv-note p{margin:0;color:var(--dsv-ink-soft)}\n.dsv-path{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.dsv-code{font-family:ui-monospace,SFMono-Regular,Consolas,'Liberation Mono',monospace;font-size:12px;padding:2px 6px;border-radius:var(--dsw-radius-xs,4px);background:var(--dsv-blue-soft);color:var(--dsv-blue-deep);border:1px solid var(--dsv-line);word-break:break-all;user-select:all}\n.dsv-pre{margin:0;padding:10px 12px;border-radius:8px;background:var(--dsv-blue-softer);border:1px solid var(--dsv-line);color:var(--dsv-ink);font-family:ui-monospace,SFMono-Regular,Consolas,'Liberation Mono',monospace;font-size:12px;line-height:18px;overflow:auto;white-space:pre}\n.dsv-error{color:#c62828;margin:0}\n.dsv-success{color:#1b7a4d;margin:0}\n.dsv-muted{color:var(--dsv-ink-soft);margin:0}\n.dsv-icon{display:block}\n.dsv-output-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.dsv-output-row .dsv-input{flex:1;min-width:200px;width:auto}";
    const ZH = {"nav":"技能库","title":"技能库","intro":"点开子技能查看详情并选中它，在底部输入任务后发送：会自动打开「技能库」对话并开始执行，所有成果保存到本次产出文件夹。","loading":"正在读取技能库…","error":"操作失败：","loadError":"读取技能库失败：","retry":"重试","refresh":"刷新","copy":"复制指令","copyDir":"复制路径","copied":"已复制","dirCopied":"路径已复制","badgeIndex":"总入口","badgeBundled":"内置","badgeUser":"技能库目录","selectedBadge":"已选","details":"详情","collapse":"收起","skillsTitle":"子技能","skillsHint":"点击一项即可选中并展开详情","dirTitle":"技能库目录","dirHint":"把新的子技能放进来（目录型 <名称>/SKILL.md，或单文件 <名称>.md），保存后自动出现在列表和对话技能目录中，无需重启或重装。","addTitle":"新增子技能","addBody":"每个子技能是一个带 YAML frontmatter 的 Markdown 文件，至少包含 name 和 description；也可以直接对助手说「把 xx 技能加入技能库」。","empty":"技能库目录里还没有子技能。","incomplete":"部分目录读取失败，列表可能不完整。","openFailed":"无法打开新对话：","copyFailed":"复制失败：","outputLabel":"产出文件夹（所有成果保存到这里的本次子文件夹）","outputHint":"发送后会在该文件夹下新建 <子技能>-<时间戳> 子目录，并把“产出保存到此文件夹”的约定写入任务。","taskLabel":"任务内容","placeholder":"描述你要做的事，例如：把这个 Word 改成书面公文并保存到产出文件夹…","send":"发送并开始","sending":"正在创建任务…","selectedPrefix":"当前子技能：","autoPick":"自动（总入口）","ctrlHint":"Ctrl+Enter 发送","started":"已创建对话并开始执行，产出文件夹：","openFolder":"打开文件夹","chooseFolder":"选择文件夹","outputRequired":"请填写产出文件夹的绝对路径。"}
    const EN = {"nav":"Skill vault","title":"Skill vault","intro":"Click a sub-skill to select it and open its details, then type a task at the bottom and send: a 技能库 chat opens and starts immediately, with every deliverable saved into this run's output folder.","loading":"Loading the skill vault…","error":"Action failed: ","loadError":"Could not read the skill vault: ","retry":"Retry","refresh":"Refresh","copy":"Copy command","copyDir":"Copy path","copied":"Copied","dirCopied":"Path copied","badgeIndex":"Index","badgeBundled":"Bundled","badgeUser":"Vault folder","selectedBadge":"Selected","details":"Details","collapse":"Collapse","skillsTitle":"Sub-skills","skillsHint":"Click an item to select it and expand its details","dirTitle":"Vault folder","dirHint":"Drop new sub-skills here (folder form <name>/SKILL.md, or a flat <name>.md). Saved skills appear in this list and the chat catalog automatically, without restarting or reinstalling.","addTitle":"Add a sub-skill","addBody":"Each sub-skill is a Markdown file with YAML frontmatter that has at least name and description. You can also tell the assistant “add skill xx to the vault”.","empty":"No sub-skills in the vault folder yet.","incomplete":"Some folders could not be read, so the list may be incomplete.","openFailed":"Could not open the new chat: ","copyFailed":"Copy failed: ","outputLabel":"Output folder (each run creates a subfolder here for its deliverables)","outputHint":"Sending creates <skill>-<timestamp> under this folder and writes the “save deliverables here” rule into the task.","taskLabel":"Task","placeholder":"Describe what you need, e.g. rewrite this Word document as a formal Chinese document and save the deliverables…","send":"Send and start","sending":"Creating task…","selectedPrefix":"Selected sub-skill: ","autoPick":"Auto (index)","ctrlHint":"Ctrl+Enter to send","started":"Chat created and started; output folder: ","openFolder":"Open folder","chooseFolder":"Choose folder","outputRequired":"Enter an absolute output folder path."}
    const EXAMPLE = "---\nname: my-skill\ndescription: 一句话说明这个子技能做什么、什么时候使用\n---\n\n# 子技能标题\n\n具体步骤与验收要求……"

    function badgeFor(source, t) {
      if (source === 'index') return t('badgeIndex')
      if (source === 'bundled') return t('badgeBundled')
      return t('badgeUser')
    }

    function VaultIcon(props) {
      const size = props && (props.size || props.width) ? (props.size || props.width) : 18
      return h('svg', { className: 'dsv-icon', width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
        h('rect', { x: 4.5, y: 4, width: 15, height: 4.4, rx: 1.5, fill: 'currentColor', opacity: 0.95 }),
        h('rect', { x: 3.5, y: 9.8, width: 15.5, height: 4.4, rx: 1.5, fill: 'currentColor', opacity: 0.7 }),
        h('rect', { x: 4.5, y: 15.6, width: 15, height: 4.4, rx: 1.5, fill: 'currentColor', opacity: 0.45 }),
        h('path', { d: 'M19.2 14.6v4.8M16.8 17h4.8', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }),
      )
    }

    function VaultPanel(props) {
      const t = props.t
      const service = props.service
      const stateTuple = React.useState({ loading: true, error: null, data: null })
      const state = stateTuple[0]
      const setState = stateTuple[1]
      const selectedTuple = React.useState('skill-vault')
      const selected = selectedTuple[0]
      const setSelected = selectedTuple[1]
      const expandedTuple = React.useState(null)
      const expanded = expandedTuple[0]
      const setExpanded = expandedTuple[1]
      const taskTuple = React.useState('')
      const task = taskTuple[0]
      const setTask = taskTuple[1]
      const outputTuple = React.useState('')
      const outputRoot = outputTuple[0]
      const setOutputRoot = outputTuple[1]
      const busyTuple = React.useState(false)
      const busy = busyTuple[0]
      const setBusy = busyTuple[1]
      const errorTuple = React.useState('')
      const actionError = errorTuple[0]
      const setActionError = errorTuple[1]
      const copiedTuple = React.useState('')
      const copied = copiedTuple[0]
      const setCopied = copiedTuple[1]
      const lastRunTuple = React.useState(null)
      const lastRun = lastRunTuple[0]
      const setLastRun = lastRunTuple[1]

      const load = React.useCallback(async () => {
        setState((previous) => ({ loading: true, error: null, data: previous.data }))
        try {
          const response = await fetch('api/skill-vault/skills', {
            cache: 'no-store',
            credentials: 'same-origin',
            headers: { accept: 'application/json' },
          })
          let payload = null
          try { payload = await response.json() } catch {}
          if (!response.ok || !payload || payload.ok === false) {
            const reason = payload && typeof payload.error === 'string' ? payload.error : ('HTTP ' + response.status)
            throw new Error(reason)
          }
          setState({ loading: false, error: null, data: payload })
          setOutputRoot((previous) => {
            if (previous) return previous
            try {
              const stored = window.localStorage.getItem(OUTPUT_KEY)
              if (stored) return stored
            } catch {}
            return typeof payload.outputRoot === 'string' ? payload.outputRoot : ''
          })
        } catch (error) {
          const message = error && error.message ? error.message : String(error)
          setState({ loading: false, error: message, data: null })
        }
      }, [])

      React.useEffect(() => { load() }, [load])
      React.useEffect(() => {
        if (!copied) return undefined
        const timer = setTimeout(() => setCopied(''), 1600)
        return () => clearTimeout(timer)
      }, [copied])

      const rememberOutput = (value) => {
        setOutputRoot(value)
        try { window.localStorage.setItem(OUTPUT_KEY, value) } catch {}
      }

      const copyText = async (text, key) => {
        setActionError('')
        try {
          await navigator.clipboard.writeText(text)
          setCopied(key)
        } catch (error) {
          const message = error && error.message ? error.message : String(error)
          setActionError(t('copyFailed') + message)
        }
      }

      const openOutputFolder = async () => {
        const value = outputRoot.trim()
        if (!value) { setActionError(t('outputRequired')); return }
        setActionError('')
        try {
          const response = await fetch('api/skill-vault/open-folder', {
            method: 'POST',
            cache: 'no-store',
            credentials: 'same-origin',
            headers: { 'content-type': 'application/json', accept: 'application/json' },
            body: JSON.stringify({ path: value }),
          })
          let payload = null
          try { payload = await response.json() } catch {}
          if (!response.ok || !payload || payload.ok === false) {
            const reason = payload && typeof payload.error === 'string' ? payload.error : ('HTTP ' + response.status)
            throw new Error(reason)
          }
        } catch (error) {
          setActionError(t('error') + (error && error.message ? error.message : String(error)))
        }
      }

      const chooseOutputFolder = async () => {
        setActionError('')
        try {
          const picked = await service.pickDirectory()
          if (typeof picked === 'string' && picked !== '') rememberOutput(picked)
        } catch (error) {
          setActionError(t('error') + (error && error.message ? error.message : String(error)))
        }
      }

      const send = async () => {
        const text = task.trim()
        if (!text || busy) return
        if (!outputRoot.trim()) { setActionError(t('outputRequired')); return }
        setBusy(true)
        setActionError('')
        setLastRun(null)
        try {
          const response = await fetch('api/skill-vault/run', {
            method: 'POST',
            cache: 'no-store',
            credentials: 'same-origin',
            headers: { 'content-type': 'application/json', accept: 'application/json' },
            body: JSON.stringify({ skill: selected, task: text, outputRoot: outputRoot.trim() }),
          })
          let payload = null
          try { payload = await response.json() } catch {}
          if (!response.ok || !payload || payload.ok === false) {
            const reason = payload && typeof payload.error === 'string' ? payload.error : ('HTTP ' + response.status)
            throw new Error(reason)
          }
          setBusy(false)
          setTask('')
          setLastRun(payload)
          try { service.openSession(payload.sessionId) } catch (error) {
            setActionError(t('openFailed') + (error && error.message ? error.message : String(error)))
          }
        } catch (error) {
          setBusy(false)
          setActionError(t('error') + (error && error.message ? error.message : String(error)))
        }
      }

      const data = state.data
      const skills = data && Array.isArray(data.skills) ? data.skills : []
      const directory = data && typeof data.directory === 'string' ? data.directory : ''

      const header = h('div', { className: 'dsv-head' },
        h('div', null,
          h('h3', { className: 'dsv-title' }, t('title')),
          h('p', { className: 'dsv-intro' }, t('intro')),
        ),
        h('div', { className: 'dsv-actions' },
          h('button', { type: 'button', className: 'dsv-btn', disabled: state.loading, onClick: load }, t('refresh')),
        ),
      )

      let listBody
      if (state.loading && !data) {
        listBody = h('p', { className: 'dsv-muted' }, t('loading'))
      } else if (state.error) {
        listBody = h('div', { className: 'dsv-error' },
          h('p', null, t('loadError') + state.error),
          h('button', { type: 'button', className: 'dsv-btn', onClick: load }, t('retry')),
        )
      } else {
        listBody = h('div', { className: 'dsv-list' },
          h('p', { className: 'dsv-list-title' }, t('skillsTitle') + ' · ' + skills.length + ' · ' + t('skillsHint')),
          data && data.complete === false ? h('p', { className: 'dsv-error' }, t('incomplete')) : null,
          skills.length === 0 ? h('p', { className: 'dsv-muted' }, t('empty')) : null,
          h('div', { className: 'dsv-skills' },
            skills.map((skill) => {
              const isSelected = skill.name === selected
              const isOpen = skill.name === expanded
              const select = () => setSelected(skill.name)
              const toggleDetails = () => setExpanded((previous) => previous === skill.name ? null : skill.name)
              return h('div', { key: skill.name, className: 'dsv-row' + (isSelected ? ' dsv-row-selected' : '') },
                h('div', { className: 'dsv-row-head' },
                  h('div', {
                    className: 'dsv-row-select',
                    role: 'button',
                    tabIndex: 0,
                    'aria-pressed': isSelected,
                    onClick: select,
                    onKeyDown: (event) => {
                      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select() }
                    },
                  },
                    h('div', { className: 'dsv-row-title' },
                      h('code', { className: 'dsv-name' }, skill.name),
                      h('span', { className: 'dsv-badge' + (skill.source === 'index' ? ' dsv-badge-index' : '') }, badgeFor(skill.source, t)),
                      isSelected ? h('span', { className: 'dsv-badge dsv-badge-selected' }, t('selectedBadge')) : null,
                    ),
                    h('p', { className: 'dsv-summary' }, skill.description),
                  ),
                  h('button', {
                    type: 'button',
                    className: 'dsv-detail-btn' + (isOpen ? ' dsv-detail-btn-open' : ''),
                    'aria-expanded': isOpen,
                    onClick: toggleDetails,
                  }, isOpen ? t('collapse') : t('details'),
                    h('span', { className: 'dsv-chevron' + (isOpen ? ' dsv-chevron-open' : ''), 'aria-hidden': true }, '▸')),
                ),
                isOpen ? h('div', { className: 'dsv-detail' },
                  h('p', { className: 'dsv-desc' }, skill.description),
                  skill.whenToUse ? h('p', { className: 'dsv-when' }, skill.whenToUse) : null,
                  h('div', { className: 'dsv-detail-actions' },
                    h('button', {
                      type: 'button',
                      className: 'dsv-btn',
                      onClick: (event) => { event.stopPropagation(); copyText('/' + skill.name + ' ', skill.name) },
                    }, copied === skill.name ? t('copied') : t('copy')),
                  ),
                ) : null,
              )
            }),
          ),
        )
      }

      const composer = h('div', { className: 'dsv-composer' },
        h('div', { className: 'dsv-field' },
          h('label', { className: 'dsv-label', htmlFor: 'dsv-output' }, t('outputLabel')),
          h('div', { className: 'dsv-output-row' },
            h('input', {
              id: 'dsv-output',
              className: 'dsv-input',
              type: 'text',
              value: outputRoot,
              spellCheck: false,
              onChange: (event) => rememberOutput(event.target.value),
            }),
            h('button', { type: 'button', className: 'dsv-btn', onClick: openOutputFolder }, t('openFolder')),
            h('button', { type: 'button', className: 'dsv-btn', onClick: chooseOutputFolder }, t('chooseFolder')),
          ),
          h('p', { className: 'dsv-hint' }, t('outputHint')),
        ),
        h('div', { className: 'dsv-field' },
          h('label', { className: 'dsv-label', htmlFor: 'dsv-task' }, t('taskLabel')),
          h('textarea', {
            id: 'dsv-task',
            className: 'dsv-textarea',
            value: task,
            placeholder: t('placeholder'),
            onChange: (event) => setTask(event.target.value),
            onKeyDown: (event) => {
              if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); send() }
            },
          }),
        ),
        h('div', { className: 'dsv-composer-foot' },
          h('p', { className: 'dsv-selected' },
            t('selectedPrefix'),
            h('code', null, selected === 'skill-vault' ? t('autoPick') : selected),
            ' · ', t('ctrlHint'),
          ),
          h('button', { type: 'button', className: 'dsv-btn dsv-btn-primary dsv-btn-send', disabled: busy || !task.trim(), onClick: send },
            busy ? t('sending') : t('send'),
          ),
        ),
      )

      const directoryNote = directory
        ? h('div', { className: 'dsv-note' },
            h('h4', { className: 'dsv-note-title' }, t('dirTitle')),
            h('div', { className: 'dsv-path' },
              h('code', { className: 'dsv-code' }, directory),
              h('button', { type: 'button', className: 'dsv-btn', onClick: () => copyText(directory, 'dir') }, copied === 'dir' ? t('dirCopied') : t('copyDir')),
            ),
            h('p', null, t('dirHint')),
          )
        : null

      const addNote = h('div', { className: 'dsv-note' },
        h('h4', { className: 'dsv-note-title' }, t('addTitle')),
        h('p', null, t('addBody')),
        h('pre', { className: 'dsv-pre' }, EXAMPLE),
      )

      const messages = []
      if (actionError) messages.push(h('p', { key: 'err', className: 'dsv-error' }, actionError))
      if (lastRun && lastRun.runDir) messages.push(h('p', { key: 'ok', className: 'dsv-success' }, t('started') + lastRun.runDir))

      return h('div', { className: props.full ? 'dsv-main' : 'dsv-root' },
        h('style', null, CSS),
        h('div', { className: 'dsv-top' }, header),
        h('div', { className: 'dsv-scroll' }, listBody, directoryNote, addNote),
        h('div', { className: 'dsv-bottom' }, composer, messages),
      )
    }

    return {
      inject: ['slots', 'locale', 'uiWorkspace'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'skill-vault: dictionaries')
        const t = ctx.locale.bind(NS)
        const service = {
          openSession(sessionId) { ctx.uiWorkspace.openSession(sessionId) },
          pickDirectory() { return ctx.uiWorkspace.pickDirectory() },
        }
        ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
          name: 'plugins.bundle.config',
          key: 'dsh-skill-vault',
          locale: NS,
        }, (ownerProps) => (!ownerProps || ownerProps.view === 'summary')
          ? null
          : h(VaultPanel, { t, service }),
        ))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: 'skill-vault',
          order: 35,
          label: () => t('nav'),
        }, VaultIcon))
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: 'skill-vault',
          locale: NS,
        }, () => h(VaultPanel, { t, service, full: true })))
      },
    }
  },
})
