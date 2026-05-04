const app = new App();
app.init();

// Bridge HTML inline event handlers to class methods
const startTimeline    = ()    => app.startTimeline();
const doReset          = ()    => app.doReset();
const openModal        = (id)  => app.modal.open(id);
const closeModal       = ()    => app.modal.close();
const saveEvent        = ()    => app.modal.save();
const eraseCurrentEvent= ()    => app.modal.erase(app.modal.editId);
const setType          = (t)   => app.modal.setType(t);
const toggleSidebar    = ()    => app.sidebar.toggle();
const zoomBy           = (f)   => app.renderer.zoomBy(f);
const zoomFit          = ()    => app.renderer.zoomFit();
const toggleThumbs     = ()    => app.toggleThumbs();
const showAddItem      = ()    => app.modal.showAddItem();
const commitItem       = ()    => app.modal.commitItem();
const cancelAddItem    = ()    => app.modal.cancelAddItem();
const addTag           = ()    => app.modal.addTag();
const previewImg       = ()    => app.modal.previewImg();
const searchArt        = ()    => app.artSearch.search(app.modal.selItype);
const exportJSON       = ()    => app.io.exportJSON();
const exportXML        = ()    => app.io.exportXML();
const importFile       = ()    => app.io.importFile();
const handleImport     = (inp) => app.io.handleImport(inp);
const pickAutoSaveFile = ()    => app.autoSave.pick();
const buildSidebar     = ()    => app.sidebar.build();
const closePop         = ()    => app.popover.close();
const focusEvent       = (id)  => app.sidebar.focusEvent(id);
