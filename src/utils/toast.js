import { toast as rawToast } from 'react-toastify'
import { localizeMessage } from '~/i18n'

const wrapMessage = (content) => (typeof content === 'string' ? localizeMessage(content) : content)

const wrapPromiseMessages = (messages = {}) => {
  const next = { ...messages }
  ;['pending', 'success', 'error'].forEach((key) => {
    if (typeof next[key] === 'string') {
      next[key] = localizeMessage(next[key])
    } else if (next[key] && typeof next[key] === 'object' && typeof next[key].render === 'string') {
      next[key] = { ...next[key], render: localizeMessage(next[key].render) }
    }
  })
  return next
}

export const appToast = Object.assign(
  (content, options) => rawToast(wrapMessage(content), options),
  rawToast,
  {
    success: (content, options) => rawToast.success(wrapMessage(content), options),
    error: (content, options) => rawToast.error(wrapMessage(content), options),
    info: (content, options) => rawToast.info(wrapMessage(content), options),
    warning: (content, options) => rawToast.warning(wrapMessage(content), options),
    warn: (content, options) => rawToast.warn(wrapMessage(content), options),
    promise: (promise, messages, options) => rawToast.promise(promise, wrapPromiseMessages(messages), options)
  }
)

export default appToast
