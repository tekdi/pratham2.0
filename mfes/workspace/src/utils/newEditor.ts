// "New editor" switch: when on (localStorage `neweditor` = "yes"), content is created and opened in the
// <single-content-editor> web component (content-editor repo) instead of the old Sunbird upload editor.

export const NEW_EDITOR_STORAGE_KEY = 'neweditor';
export const NEW_EDITOR_PATH = '/workspace/content/single-content';
export const NEW_EDITOR_CHANGE_EVENT = 'neweditor-change';

export const isNewEditorEnabled = (): boolean =>
  typeof window !== 'undefined' && localStorage.getItem(NEW_EDITOR_STORAGE_KEY) === 'yes';

export const setNewEditorEnabled = (enabled: boolean): void => {
  if (enabled) localStorage.setItem(NEW_EDITOR_STORAGE_KEY, 'yes');
  else localStorage.removeItem(NEW_EDITOR_STORAGE_KEY);
  window.dispatchEvent(new Event(NEW_EDITOR_CHANGE_EVENT));
};

/**
 * Route for opening a content (PDF, video, H5P…) for editing: the new editor when the switch is on,
 * otherwise the old `/upload-editor` with the given query.
 */
export const contentEditorRoute = (
  query: Record<string, string | boolean | undefined>
): { pathname: string; query: Record<string, string | boolean | undefined> } =>
  isNewEditorEnabled()
    ? { pathname: NEW_EDITOR_PATH, query: { identifier: query.identifier } }
    : { pathname: '/upload-editor', query };
