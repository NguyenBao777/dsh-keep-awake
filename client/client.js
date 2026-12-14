// Browser half of @elixir03/dsh-keep-awake: one on/off row in Settings → General.
//
// Shipped as written, in the client module system's lazy-CJS factory format
// (the same wrapper DSH's own `lib/client.js` bundles use), so no bundler runs
// at install time. Only modules from DSH's shared platform table are required.
window.__ModuleLoader__.load({id:`@elixir03/dsh-keep-awake`,factory:require=>{var module={exports:{}};var exports=module.exports;Object.defineProperty(exports,Symbol.toStringTag,{value:`Module`});
const React = require('react')
const { Switch } = require('@deepseek-ai/dsh-client-ui-primitives')

/** Settings namespace: the plugin's profile entry id (see cordis.patch.yml). */
const ENTRY_ID = 'keep-awake'
/** Dictionary namespace for this row's copy. */
const NS = 'keepAwake'
const PACKAGE = '@elixir03/dsh-keep-awake'

const dictionaries = {
  en: { title: 'Keep computer awake', description: 'Prevent the computer from sleeping while DeepSeek Harness is open', error: 'Could not save this setting. Try again.' },
  zh: { title: '保持电脑唤醒', description: 'DeepSeek Harness 打开时阻止电脑进入睡眠', error: '无法保存此设置，请重试。' },
  ja: { title: 'コンピューターをスリープさせない', description: 'DeepSeek Harness の起動中はコンピューターをスリープさせません', error: '設定を保存できませんでした。もう一度お試しください。' },
  es: { title: 'Mantener el equipo activo', description: 'Evita que el equipo entre en suspensión mientras DeepSeek Harness está abierto', error: 'No se pudo guardar este ajuste. Inténtalo de nuevo.' },
  fr: { title: 'Garder l’ordinateur éveillé', description: 'Empêche la mise en veille de l’ordinateur tant que DeepSeek Harness est ouvert', error: 'Impossible d’enregistrer ce réglage. Réessayez.' },
  de: { title: 'Computer wach halten', description: 'Verhindert den Ruhezustand des Computers, solange DeepSeek Harness geöffnet ist', error: 'Die Einstellung konnte nicht gespeichert werden. Bitte erneut versuchen.' },
  ru: { title: 'Не давать компьютеру засыпать', description: 'Компьютер не переходит в спящий режим, пока открыт DeepSeek Harness', error: 'Не удалось сохранить настройку. Попробуйте ещё раз.' },
  pt: { title: 'Manter o computador ativo', description: 'Impede que o computador entre em suspensão enquanto o DeepSeek Harness estiver aberto', error: 'Não foi possível salvar esta configuração. Tente novamente.' },
  vi: { title: 'Giữ máy tính luôn thức', description: 'Không cho máy tính ngủ khi DeepSeek Harness đang mở', error: 'Không lưu được cài đặt. Hãy thử lại.' },
}

// Same metrics as the built-in General rows (ui-settings-general).
const cssText = `.dsh-keep-awake_row{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:16px 0;border-bottom:.5px solid var(--dsw-alias-border-l2)}.dsh-keep-awake_title{font-size:14px;line-height:20px}.dsh-keep-awake_description{margin-top:4px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}`
const cssTag = `${PACKAGE}/row.css`
if (typeof document !== `undefined` && document.querySelector(`style[data-plugin-css=` + JSON.stringify(cssTag) + `]`) === null) {
  const tag = document.createElement(`style`)
  tag.dataset.plugin = PACKAGE
  tag.dataset.pluginCss = cssTag
  tag.textContent = cssText
  document.head.appendChild(tag)
}

/**
 * The General row. `form` is the shared settings form of the plugin entry;
 * `t` is the localized copy synthesized from the row's `locale`.
 */
function KeepAwakeRow({ form, t }) {
  const read = () => form.getSnapshot()
  const snapshot = React.useSyncExternalStore(form.subscribe.bind(form), read, read)
  const enabled = snapshot.value?.enabled !== false
  const [busy, setBusy] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const h = React.createElement
  return h('div', { className: 'dsh-keep-awake_row', 'data-plugin': PACKAGE },
    h('div', null,
      h('div', { className: 'dsh-keep-awake_title' }, t('title')),
      h('div', { className: 'dsh-keep-awake_description' }, t('description')),
      failed ? h('div', { role: 'alert' }, t('error')) : null),
    h(Switch, {
      checked: enabled,
      disabled: busy || snapshot.status !== 'ready',
      label: t('title'),
      onChange: (next) => {
        setFailed(false)
        setBusy(true)
        form.set('enabled', next)
          .then((accepted) => { if (!accepted) setFailed(true) }, () => { setFailed(true) })
          .finally(() => { setBusy(false) })
      },
    }))
}

const inject = ['slots', 'locale', 'configForms']

function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, dictionaries), `${PACKAGE}: dictionaries`)
  // Show the row only while the Host serves this plugin's settings, i.e. while
  // the plugin is installed and switched on in Plugins.
  ctx.slots.inject(`settings.general.item`, () => ctx.configForms.whileServed([ENTRY_ID], () => ctx.slots.register({
    name: `settings.general.item`, id: `keep-awake`, order: 16, locale: NS,
    inject: () => ({ form: ctx.configForms.get(ENTRY_ID) }),
  }, KeepAwakeRow)))
}

exports.KeepAwakeRow = KeepAwakeRow
exports.apply = apply
exports.dictionaries = dictionaries
exports.inject = inject
return module.exports}});
