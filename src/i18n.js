// Internationalisation de l'interface : anglais par défaut, français en option.
// La sandbox (src/plugin.js) ne renvoie que des CODES ; tout texte lisible vient d'ici.
// Une valeur peut être un objet { one, other } : la forme est choisie par Intl.PluralRules sur params.n.

export const SUPPORTED = ['en', 'fr'];
export const STORAGE_KEY = 'orphan-rescue.lang';

/** Langue initiale : choix mémorisé > première langue du navigateur prise en charge > anglais. */
export function pickLang(saved, browserLanguages = []) {
  if (SUPPORTED.includes(saved)) return saved;
  for (const l of browserLanguages || []) {
    const code = String(l || '').slice(0, 2).toLowerCase();
    if (SUPPORTED.includes(code)) return code;
  }
  return 'en';
}

const en = {
  'app.title': 'Orphan Rescue',
  'lang.label': 'Language',
  'scope.label': 'Scope',
  'scope.page': 'Page', 'scope.page.sub': 'all', 'scope.page.title': 'Every orphan root on the page',
  'scope.selection': 'Selection', 'scope.selection.sub': 'targeted', 'scope.selection.title': 'Only what is selected',
  'scope.page.full': 'whole page', 'scope.selection.full': 'selection',
  'method.label': 'Method',
  'method.inplace': 'In place', 'method.inplace.sub': 'keeps the page',
  'method.inplace.title': 'Reconnects the existing root: same id, same place, same layout. A probe on a clone runs first.',
  'method.replace': 'Replace', 'method.replace.sub': 'cancellable',
  'method.replace.title': 'Builds a new instance, swaps it in for the orphan, then deletes the orphan (new id). Cancellable.',
  'method.inplace.name': 'in place', 'method.replace.name': 'replacement',
  'btn.scan': '1 · List orphans', 'btn.scanning': 'Reading…',
  'btn.save': 'Save a version', 'save.ok': 'Version saved ✓', 'save.fail': 'Save failed',
  'save.label': 'before-orphan-reconnection',
  'careful': 'Careful mode: hide the orphan and wait for my confirmation before deleting it',
  'privacy': 'Everything happens inside this file: the plugin sends nothing outside. The values of each orphan are saved to a local JSON file before any change.',
  'confirm.ask': 'Confirm?',
  'details': 'Details',

  'sum.line': 'Page {page} · scope: {scope}',
  'sum.libs': 'Libraries read: {list}', 'sum.libs.none': 'No connected library found.',
  'sum.roots': '{from} → {to} roots',
  'stat.instances': 'instances', 'stat.roots': 'orphan roots', 'stat.nodes': 'orphan nodes',
  'stat.ready': 'ready ({detail})',
  'stat.targeted': '{n} in scope', 'stat.toConfirm': '{n} to confirm',
  'list.empty': 'No orphan root in this scope.',
  'group.reconnect': 'Reconnect ({n})',

  'tag.MATCH_UNIQUE': 'Source found', 'tag.VARIANTE_OK': 'Exact variant', 'tag.CHOIX_MANUEL': 'Source chosen',
  'tag.SOURCE_PROBABLE': 'Probable source (to confirm)', 'tag.MATCH_AMBIGU': 'Several sources',
  'tag.VARIANTE_AMBIGUE': 'Ambiguous variant', 'tag.AUCUN_MATCH': 'No source', 'tag.VARIANTE_ABSENTE': 'Variant not found',
  'advice.AUCUN_MATCH': 'No source with this name in the connected libraries: connect the library (Assets, Libraries), then list again.',
  'advice.SOURCE_PROBABLE': 'Approximate source to confirm: click “Use this source” after checking.',
  'advice.MATCH_AMBIGU': 'Several components share this name: choose the source.',
  'advice.VARIANTE_AMBIGUE': 'Several identical variants: choose by hand.',
  'advice.VARIANTE_ABSENTE': 'No identical variant in the library: pick the closest one or republish the library.',

  'cand.variants.exact': { one: '{n} variant · exact variant found', other: '{n} variants · exact variant found' },
  'cand.variants.closest': { one: '{n} variant · none identical, closest first:', other: '{n} variants · none identical, closest first:' },
  'cand.diffs': { one: '{n} difference', other: '{n} differences' },
  'cand.useVariant': 'Use this variant',
  'cand.possible': 'Possible sources:',
  'cand.confidence': '{score} · {level} confidence',
  'conf.medium': 'medium', 'conf.low': 'low',
  'cand.library': 'Library: {library}',
  'cand.nodes': ' · {orphan} nodes (orphan) vs {source} (source)',
  'cand.useSource': 'Use this source', 'cand.analyzing': 'Analyzing…',
  'cand.manualHint': 'Manual choice: check the before / after preview before reconnecting.',
  'diff.structure': '{path}: structure',
  'diff.value': '{path}:{field} orphan={orphan} variant={variant}',

  'row.preview': 'Before / after preview', 'row.reconnect': 'Reconnect', 'row.values': 'Values (JSON)',
  'row.commit': 'Confirm: delete the hidden orphan', 'row.cancel': 'Cancel (show the orphan again)',
  'row.noValues': 'No values saved yet: run “Reconnect” first.',

  'preview.running': 'Preview in progress (nothing is modified: a temporary instance is created off-canvas, then deleted)…',
  'preview.before': 'Before (orphan)', 'preview.after': 'After (reconnected)', 'preview.noExport': 'Export unavailable',
  'preview.none': 'No modified content to carry over: the component instance is identical.',
  'preview.problems': 'Elements that will not be reconnected: the structure differs from the component. The reconnection will be refused.',
  'lines.token': ' · linked to a token',
  'lines.hidden': 'hidden', 'lines.visible': 'visible',
  'kept_icon': 'Icon kept: “{name}”',
  'kept_text': 'Text kept: “{text}”',
  'kept_font_size': 'Font size kept: {size}',
  'kept_fill': 'Fill kept{layer}{token}',
  'kept_stroke': 'Stroke kept{layer}{token}',
  'kept_visibility': 'Visibility kept{layer}: {state}',
  'kept_opacity': 'Opacity kept{layer}: {value}',
  'problem.absent_from_master': 'missing from the component (structure differs)',
  'problem.absent_from_orphan': 'missing from the orphan (structure differs)',
  'problem.icon_ambiguous': 'icon / sub-instance “{name}”: ambiguous source',
  'problem.icon_not_found': 'icon / sub-instance “{name}”: source not found',

  'pick.btn': 'Use the selected component',
  'pick.hint': 'In Penpot, select the right component (or a copy of it), then click.',
  'err.no_selection': 'Nothing is selected in Penpot. Select the component first.',
  'err.selection_is_orphan': 'The selection is the orphan itself. Select the source component.',
  'err.selection_not_component': 'The selection is not a component or a component copy.',
  'err.shape_not_found': 'Element not found.',
  'err.orphan_not_found': 'Orphan not found.',
  'err.component_not_found': 'Component not found.',
  'err.orphan_or_component_not_found': 'Orphan or component not found.',
  'err.build_in_progress': 'A reconstruction is already in progress for this root.',
  'err.blocked_by_orphan_ancestor': 'The parent is inside the orphan subtree “{name}”. Reconnect the outermost orphan ancestor first.',
  'err.variant_mismatch': 'The linked variant differs from the requested one: new instance deleted, orphan untouched.',
  'err.structure_unreconcilable': 'Structure cannot be reconciled: orphan left untouched, new instance deleted.',
  'err.orphan_no_parent': 'The orphan has no parent.',
  'err.insert_failed': 'insertChild failed: {message}',
  'err.verification_failed': 'Verification inconclusive: nothing was changed (new instance removed, orphan intact).',
  'err.no_build_pending': 'No reconstruction in progress.',
  'err.delete_refused_unverified': 'Verification inconclusive: deletion refused.',
  'err.fresh_not_found_kept': 'New instance not found: orphan kept.',
  'err.remove_failed': 'remove() failed: {message} (Ctrl+Z is possible).',
  'err.cancel_failed': 'Cancel failed: {message}',
  'err.swap_unsafe': 'In-place reconnection judged unsafe for this component (the probe on a clone destroyed or mislinked the root). Nothing was changed. Use the “Replace” method.',
  'err.swap_failed': 'swapComponent failed: {message}',
  'err.root_lost_after_swap': 'Root not found after the reconnection: undo with Ctrl+Z (a version was saved).',
  'err.structure_differs_partial': 'Structure differs from the component: values only partly applied. Ctrl+Z to go back.',
  'err.not_ready_kept': 'Not ready: orphan kept.',
  'err.preview_failed': 'Preview failed: {message}',
  'err.unexpected': 'Unexpected plugin error: {message}',
  'err.no_response': 'No answer from the plugin ({cmd}). Wait about 60 s, then read again without replaying any write.',
  'err.history_unavailable': 'Undo history not exposed by this version.',
  'note.verification_inconclusive': 'Verification inconclusive: check by eye, Ctrl+Z undoes (a version was saved before the batch).',
  'generic.failure': 'Failed',
  'detail.sizeDiffers': 'size differs after reconnection',

  'run.saving': 'Saving a version of the file…',
  'run.saveFailed': '⚠ Could not save a version: reconnection cancelled. Save by hand, then try again.',
  'run.interrupted': 'Batch interrupted: the roots already processed are kept.',
  'run.progress.inplace': 'Values saved… probing on a clone… reconnecting…',
  'run.progress.replace': 'Values saved… reconnecting…',
  'run.ok.inplace': { one: '✓ Reconnected in place · {n} value kept', other: '✓ Reconnected in place · {n} values kept' },
  'run.ok.replace': { one: '✓ Reconnected to the right component · {n} value kept', other: '✓ Reconnected to the right component · {n} values kept' },
  'suffix.idChanged': ' · id changed', 'suffix.checkOrder': ' · check the order', 'suffix.sizeDiffers': ' · size differs',
  'toast.stopUndo': 'Stopped: Ctrl+Z, then check visually.',
  'toast.stoppedFirstError': 'Batch stopped at the first error.',
  'toast.hiddenWaiting': { one: '{n} root reconnected, orphan hidden. Check, then confirm or cancel.', other: '{n} roots reconnected, orphans hidden. Check, then confirm or cancel.' },
  'toast.inplaceDone': { one: '{n} root reconnected in place.', other: '{n} roots reconnected in place.' },
  'toast.undoAll': ' Ctrl+Z undoes the whole batch.', 'toast.undoSteps': ' Ctrl+Z undoes step by step.',
  'commit.deleted': 'Orphan deleted. Check visually, then list again once the plugin responds.',
  'toast.deleted': { one: '{n} orphan deleted. The plugin may freeze for a moment: do not relaunch anything.', other: '{n} orphans deleted. The plugin may freeze for a moment: do not relaunch anything.' },
  'cancel.done': 'Cancelled: new instance deleted, orphan shown again and intact.',

  'bar.title': 'Batch',
  'bar.ready': '{n} ready', 'bar.done': '{n} reconnected', 'bar.pending': '{n} awaiting confirmation',
  'bar.reconnect': 'Reconnect the batch ({n})', 'bar.confirm': 'Confirm the batch?',
  'bar.stop': 'Interrupt', 'bar.stopping': 'Stopping after the current root…',
  'bar.commit': 'Confirm the batch ({n})', 'bar.cancel': 'Cancel the batch',
  'bar.note.inplace': 'In place: the root keeps its id, its place and its layout. A probe on a clone runs before each reconnection and a version of the file is saved before the first one. Cancelling: “Interrupt” stops the batch after the current root; Ctrl+Z then undoes the batch (in one step when the API allows it).',
  'bar.note.replace': 'Replace: “Cancel the batch” shows the orphans again and deletes the new instances as long as you have not confirmed.',

  'report.title': 'Report',
  'report.done': '{n} reconnected', 'report.failed': '{n} failed', 'report.notDone': '{n} not reconnected',
  'report.failures': 'Failures', 'report.notReconnected': 'Elements not reconnected',
  'report.more': '… and {n} more in the file',
  'report.ready': 'Ready: not processed in this session.',
  'report.dlTxt': 'Download (.txt)', 'report.dlJson': 'Download (.json)',
  'rt.title': 'Orphan component reconnection report',
  'rt.header': 'Page: {page} · scope: {scope} · method: {method}',
  'rt.date': 'Date: {date}',
  'rt.done': 'Reconnected ({n})', 'rt.failed': 'Failures ({n})', 'rt.notDone': 'Not reconnected ({n})',
  'file.values': 'orphan-values', 'file.report': 'orphan-report',
};

const fr = {
  'app.title': 'Reconnecter composant orphelin',
  'lang.label': 'Langue',
  'scope.label': 'Périmètre',
  'scope.page': 'Page', 'scope.page.sub': 'tout', 'scope.page.title': 'Toutes les racines orphelines de la page',
  'scope.selection': 'Sélection', 'scope.selection.sub': 'ciblé', 'scope.selection.title': 'Seulement ce qui est sélectionné',
  'scope.page.full': 'page entière', 'scope.selection.full': 'sélection',
  'method.label': 'Méthode',
  'method.inplace': 'En place', 'method.inplace.sub': 'conserve la page',
  'method.inplace.title': 'Reconnecte la racine existante : même id, même place, même mise en page. Une sonde sur un clone passe avant.',
  'method.replace': 'Remplacement', 'method.replace.sub': 'annulable',
  'method.replace.title': "Construit une instance neuve, la substitue à l'orphelin puis le supprime (nouvel id). Annulable.",
  'method.inplace.name': 'en place', 'method.replace.name': 'remplacement',
  'btn.scan': '1 · Lister les orphelins', 'btn.scanning': 'Lecture en cours…',
  'btn.save': 'Sauvegarder une version', 'save.ok': 'Version enregistrée ✓', 'save.fail': 'Échec de la sauvegarde',
  'save.label': 'avant-reconnexion-orphelins',
  'careful': "Mode prudent : masquer l'orphelin et attendre ma validation avant de le supprimer",
  'privacy': "Tout se passe dans ce fichier : le plugin n'envoie rien à l'extérieur. Les valeurs de chaque orphelin sont enregistrées dans un fichier JSON local avant toute modification.",
  'confirm.ask': 'Confirmer ?',
  'details': 'Détails',

  'sum.line': 'Page {page} · périmètre : {scope}',
  'sum.libs': 'Librairies lues : {list}', 'sum.libs.none': 'Aucune librairie connectée trouvée.',
  'sum.roots': '{from} → {to} racines',
  'stat.instances': 'instances', 'stat.roots': 'racines orphelines', 'stat.nodes': 'nœuds orphelins',
  'stat.ready': 'prêtes ({detail})',
  'stat.targeted': '{n} ciblées', 'stat.toConfirm': '{n} à confirmer',
  'list.empty': 'Aucune racine orpheline dans ce périmètre.',
  'group.reconnect': 'Reconnecter ({n})',

  'tag.MATCH_UNIQUE': 'Source trouvée', 'tag.VARIANTE_OK': 'Variante exacte', 'tag.CHOIX_MANUEL': 'Source choisie',
  'tag.SOURCE_PROBABLE': 'Source probable (à confirmer)', 'tag.MATCH_AMBIGU': 'Plusieurs sources',
  'tag.VARIANTE_AMBIGUE': 'Variante ambiguë', 'tag.AUCUN_MATCH': 'Source absente', 'tag.VARIANTE_ABSENTE': 'Variante non trouvée',
  'advice.AUCUN_MATCH': 'Aucune source de ce nom dans les librairies connectées : connectez la librairie (Assets, Libraries) puis relancez la liste.',
  'advice.SOURCE_PROBABLE': 'Source approchée à confirmer : cliquez « Utiliser cette source » après contrôle.',
  'advice.MATCH_AMBIGU': 'Plusieurs composants portent ce nom : choisissez la source.',
  'advice.VARIANTE_AMBIGUE': 'Plusieurs variantes identiques : choisissez à la main.',
  'advice.VARIANTE_ABSENTE': 'Aucune variante identique dans la librairie : choisissez la plus proche ou republiez la librairie.',

  'cand.variants.exact': { one: '{n} variante · variante exacte trouvée', other: '{n} variantes · variante exacte trouvée' },
  'cand.variants.closest': { one: '{n} variante · aucune identique, les plus proches :', other: '{n} variantes · aucune identique, les plus proches :' },
  'cand.diffs': { one: '{n} écart', other: '{n} écarts' },
  'cand.useVariant': 'Utiliser cette variante',
  'cand.possible': 'Sources possibles :',
  'cand.confidence': '{score} · confiance {level}',
  'conf.medium': 'moyenne', 'conf.low': 'faible',
  'cand.library': 'Librairie : {library}',
  'cand.nodes': ' · {orphan} nœuds (orphelin) contre {source} (source)',
  'cand.useSource': 'Utiliser cette source', 'cand.analyzing': 'Analyse…',
  'cand.manualHint': "Choix manuel : vérifiez l'aperçu avant / après avant de reconnecter.",
  'diff.structure': '{path} : structure',
  'diff.value': '{path}:{field} orphelin={orphan} variante={variant}',

  'row.preview': 'Aperçu avant / après', 'row.reconnect': 'Reconnecter', 'row.values': 'Valeurs (JSON)',
  'row.commit': "Valider : supprimer l'orphelin masqué", 'row.cancel': "Annuler (réafficher l'orphelin)",
  'row.noValues': "Aucune valeur enregistrée : lancez « Reconnecter » d'abord.",

  'preview.running': "Aperçu en cours (rien n'est modifié : une instance temporaire est créée hors zone puis supprimée)…",
  'preview.before': 'Avant (orphelin)', 'preview.after': 'Après (reconnecté)', 'preview.noExport': 'Export indisponible',
  'preview.none': "Aucun contenu modifié à reporter : l'instance du composant est identique.",
  'preview.problems': 'Éléments qui ne seront pas reconnectés : structure différente du composant. La reconnexion sera refusée.',
  'lines.token': ' · lié à un token',
  'lines.hidden': 'masqué', 'lines.visible': 'visible',
  'kept_icon': 'Icône conservée : « {name} »',
  'kept_text': 'Texte conservé : « {text} »',
  'kept_font_size': 'Taille de police conservée : {size}',
  'kept_fill': 'Remplissage conservé{layer}{token}',
  'kept_stroke': 'Contour conservé{layer}{token}',
  'kept_visibility': 'Visibilité conservée{layer} : {state}',
  'kept_opacity': 'Opacité conservée{layer} : {value}',
  'problem.absent_from_master': 'absent du maître (structure divergente)',
  'problem.absent_from_orphan': "absent de l'orphelin (structure divergente)",
  'problem.icon_ambiguous': 'icône / sous-instance « {name} » : source ambiguë',
  'problem.icon_not_found': 'icône / sous-instance « {name} » : source introuvable',

  'pick.btn': 'Utiliser le composant sélectionné',
  'pick.hint': 'Dans Penpot, sélectionnez le bon composant (ou une copie), puis cliquez.',
  'err.no_selection': "Rien n'est sélectionné dans Penpot. Sélectionnez d'abord le composant.",
  'err.selection_is_orphan': "La sélection est l'orphelin lui-même. Sélectionnez le composant source.",
  'err.selection_not_component': "La sélection n'est pas un composant ni une copie de composant.",
  'err.shape_not_found': 'Élément introuvable.',
  'err.orphan_not_found': 'Orphelin introuvable.',
  'err.component_not_found': 'Composant introuvable.',
  'err.orphan_or_component_not_found': 'Orphelin ou composant introuvable.',
  'err.build_in_progress': 'Reconstruction déjà en cours pour cette racine.',
  'err.blocked_by_orphan_ancestor': "Le parent est dans le sous-arbre orphelin « {name} ». Reconnectez d'abord l'ancêtre orphelin le plus externe.",
  'err.variant_mismatch': 'Variante liée ≠ variante demandée : instance neuve supprimée, orphelin intact.',
  'err.structure_unreconcilable': 'Structure non réconciliable : orphelin laissé intact, instance neuve supprimée.',
  'err.orphan_no_parent': 'Orphelin sans parent.',
  'err.insert_failed': 'insertChild a échoué : {message}',
  'err.verification_failed': "Vérification non concluante : rien n'a été modifié (instance neuve retirée, orphelin intact).",
  'err.no_build_pending': 'Aucune reconstruction en cours.',
  'err.delete_refused_unverified': 'Vérification non concluante : suppression refusée.',
  'err.fresh_not_found_kept': 'Instance neuve introuvable : orphelin conservé.',
  'err.remove_failed': 'remove() a échoué : {message} (Ctrl+Z possible).',
  'err.cancel_failed': "L'annulation a échoué : {message}",
  'err.swap_unsafe': "Reconnexion en place jugée dangereuse pour ce composant (la sonde sur un clone a détruit ou mal lié la racine). Rien n'a été modifié. Utilisez la méthode « Remplacement ».",
  'err.swap_failed': 'swapComponent a échoué : {message}',
  'err.root_lost_after_swap': 'Racine introuvable après la reconnexion : annulez avec Ctrl+Z (une version a été enregistrée).',
  'err.structure_differs_partial': 'Structure différente du composant : valeurs partielles. Ctrl+Z pour revenir en arrière.',
  'err.not_ready_kept': 'Non prêt : orphelin conservé.',
  'err.preview_failed': "L'aperçu a échoué : {message}",
  'err.unexpected': 'Erreur inattendue du plugin : {message}',
  'err.no_response': "Pas de réponse du plugin ({cmd}). Attendez ~60 s puis relisez, sans rejouer d'écriture.",
  'err.history_unavailable': "Historique d'annulation non exposé par cette version.",
  'note.verification_inconclusive': "Vérification non concluante : contrôlez à l'œil, Ctrl+Z annule (version enregistrée avant le lot).",
  'generic.failure': 'Échec',
  'detail.sizeDiffers': 'taille différente après reconnexion',

  'run.saving': "Enregistrement d'une version du fichier…",
  'run.saveFailed': '⚠ Sauvegarde impossible : reconnexion annulée. Sauvegardez à la main puis réessayez.',
  'run.interrupted': 'Lot interrompu : les racines déjà traitées sont conservées.',
  'run.progress.inplace': 'Valeurs enregistrées… sonde sur un clone… reconnexion…',
  'run.progress.replace': 'Valeurs enregistrées… reconnexion en cours…',
  'run.ok.inplace': { one: '✓ Reconnectée en place · {n} valeur conservée', other: '✓ Reconnectée en place · {n} valeurs conservées' },
  'run.ok.replace': { one: '✓ Reconnectée au bon composant · {n} valeur conservée', other: '✓ Reconnectée au bon composant · {n} valeurs conservées' },
  'suffix.idChanged': ' · id changé', 'suffix.checkOrder': ' · ordre à contrôler', 'suffix.sizeDiffers': ' · taille différente',
  'toast.stopUndo': 'Arrêt : Ctrl+Z puis contrôle visuel.',
  'toast.stoppedFirstError': 'Lot arrêté à la première erreur.',
  'toast.hiddenWaiting': { one: '{n} racine reconnectée, orphelin masqué. Contrôlez, puis validez ou annulez.', other: '{n} racines reconnectées, orphelins masqués. Contrôlez, puis validez ou annulez.' },
  'toast.inplaceDone': { one: '{n} racine reconnectée en place.', other: '{n} racines reconnectées en place.' },
  'toast.undoAll': ' Ctrl+Z annule tout le lot.', 'toast.undoSteps': ' Ctrl+Z annule pas à pas.',
  'commit.deleted': "Orphelin supprimé. Contrôle visuel dans l'interface, puis relancez la liste quand le plugin répond.",
  'toast.deleted': { one: '{n} orphelin supprimé. Le plugin peut geler un moment : ne relancez rien.', other: '{n} orphelins supprimés. Le plugin peut geler un moment : ne relancez rien.' },
  'cancel.done': "Annulé : instance neuve supprimée, orphelin réaffiché et intact.",

  'bar.title': 'Lot',
  'bar.ready': { one: '{n} prête', other: '{n} prêtes' },
  'bar.done': { one: '{n} reconnectée', other: '{n} reconnectées' },
  'bar.pending': { one: '{n} en attente de validation', other: '{n} en attente de validation' },
  'bar.reconnect': 'Reconnecter le lot ({n})', 'bar.confirm': 'Confirmer le lot ?',
  'bar.stop': 'Interrompre', 'bar.stopping': 'Arrêt après la racine en cours…',
  'bar.commit': 'Valider le lot ({n})', 'bar.cancel': 'Annuler le lot',
  'bar.note.inplace': "En place : la racine garde son id, sa place et sa mise en page. Une sonde sur un clone précède chaque reconnexion et une version du fichier est enregistrée avant la première. Annulation : « Interrompre » arrête le lot après la racine en cours ; Ctrl+Z annule ensuite le lot (en une fois si l'API le permet).",
  'bar.note.replace': "Remplacement : « Annuler le lot » réaffiche les orphelins et supprime les instances neuves tant que vous n'avez pas validé.",

  'report.title': 'Rapport',
  'report.done': { one: '{n} reconnectée', other: '{n} reconnectées' },
  'report.failed': { one: '{n} échec', other: '{n} échecs' },
  'report.notDone': { one: '{n} non reconnectée', other: '{n} non reconnectées' },
  'report.failures': 'Échecs', 'report.notReconnected': 'Éléments non reconnectés',
  'report.more': '… et {n} autre(s) dans le fichier',
  'report.ready': 'Prête : non traitée dans cette session.',
  'report.dlTxt': 'Télécharger (.txt)', 'report.dlJson': 'Télécharger (.json)',
  'rt.title': 'Rapport de reconnexion des composants orphelins',
  'rt.header': 'Page : {page} · périmètre : {scope} · méthode : {method}',
  'rt.date': 'Date : {date}',
  'rt.done': 'Reconnectées ({n})', 'rt.failed': 'Échecs ({n})', 'rt.notDone': 'Non reconnectées ({n})',
  'file.values': 'valeurs-orphelins', 'file.report': 'rapport-orphelins',
};

// Les formes plurielles françaises/anglaises de « bar.* » et « report.* » sont des objets en FR seulement
// quand le mot s'accorde ; côté anglais une chaîne suffit (« 2 ready », « 1 reconnected »).
export const DICT = { en, fr };

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * Fabrique les fonctions de traduction d'une langue.
 *  t(key, params)  -> texte brut
 *  h(key, params)  -> HTML : les paramètres texte sont échappés ; { html } passe tel quel
 *  num(n) / pct(x) -> nombres et pourcentages localisés ; date(d) -> date et heure localisées
 */
export function createI18n(lang) {
  const code = SUPPORTED.includes(lang) ? lang : 'en';
  const dict = DICT[code];
  const plural = new Intl.PluralRules(code);
  const nf = new Intl.NumberFormat(code);
  const pf = new Intl.NumberFormat(code, { style: 'percent', maximumFractionDigits: 0 });
  const df = new Intl.DateTimeFormat(code, { dateStyle: 'medium', timeStyle: 'short' });

  function raw(key, params, escapeText) {
    let v = dict[key] ?? DICT.en[key];
    if (v === undefined) return key;                                   // clé manquante : visible, jamais silencieuse
    if (typeof v === 'object') v = v[plural.select(Number(params.n))] ?? v.other;
    return v.replace(/\{(\w+)\}/g, (m, k) => {
      if (!(k in params)) return m;
      const x = params[k];
      if (typeof x === 'number') return nf.format(x);
      if (x && typeof x === 'object' && 'html' in x) return escapeText ? x.html : String(x.html).replace(/<[^>]*>/g, '');
      return escapeText ? esc(x) : String(x);
    });
  }
  return {
    lang: code,
    t: (key, params = {}) => raw(key, params, false),
    h: (key, params = {}) => raw(key, params, true),
    num: (n) => nf.format(n),
    pct: (x) => pf.format(x),
    date: (d) => df.format(d instanceof Date ? d : new Date(d)),
    has: (key) => key in dict || key in DICT.en,
  };
}
