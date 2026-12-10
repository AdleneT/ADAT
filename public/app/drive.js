/* Retour de la connexion Google Drive (voir crm/js/56-google-drive.js).
   Google renvoie le jeton dans le fragment de l'adresse : on le dépose pour l'onglet du CRM (même origine), on efface l'adresse, on ferme. */
(function () {
  var p = new URLSearchParams(location.hash.slice(1)), q = new URLSearchParams(location.search)
  var r = { state: p.get('state') || q.get('state') || '', token: p.get('access_token') || '', expires: p.get('expires_in') || '', error: p.get('error') || q.get('error') || '' }
  history.replaceState(null, '', location.pathname)
  var m = document.getElementById('m')
  if (!r.state) { m.textContent = 'Cette page sert uniquement au retour de la connexion Google Drive.'; return }
  try { localStorage.setItem('adat-gdrive-return', JSON.stringify(r)) } catch (e) { m.textContent = 'Connexion impossible : le stockage du navigateur est bloqué.'; return }
  m.textContent = r.token ? 'Google Drive est connecté. Vous pouvez fermer cette fenêtre.' : 'Connexion annulée. Vous pouvez fermer cette fenêtre.'
  setTimeout(function () { window.close() }, 300)
})()
