/**
 * Scolapay - Gestion des Étudiants
 * Script gérant l'inscription asynchrone et les redirections de facturation.
 */
document.addEventListener("DOMContentLoaded", function () {

    // ========================================================
    // 1. INSCRIPTION D'UN NOUVEL ÉLÈVE (AJOUT VIA API DJANGO)
    // ========================================================
    const studentForm = document.getElementById('student-form');

    if (studentForm) {
        studentForm.addEventListener('submit', async function (e) {
            e.preventDefault(); // Empêche le rechargement classique de la page

            // Récupération des valeurs des champs du formulaire
            const nom = document.getElementById('student-lastname').value.trim();
            const prenom = document.getElementById('student-firstname').value.trim();
            const classe = document.getElementById('student-class').value;
            const btnSave = document.getElementById('btn-save-student');

            // Modification visuelle du bouton pendant l'envoi
            btnSave.innerText = "⏳ Inscription dans la base de données...";
            btnSave.disabled = true;

            try {
                // Envoi des données au serveur Django au format JSON
                const response = await fetch('/api/etudiants/ajouter/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        // Si vous utilisez la protection CSRF intégrée de Django, décommentez la ligne suivante :
                        // 'X-CSRFToken': getCookie('csrftoken')
                    },
                    body: JSON.stringify({
                        nom: nom,
                        prenom: prenom,
                        classe: classe
                    })
                });

                // Vérification du statut de la réponse HTTP
                if (!response.ok) {
                    throw new Error("Impossible d'enregistrer l'étudiant. Veuillez vérifier le serveur.");
                }

                const data = await response.json();

                // Notification de succès et affichage du matricule généré dynamiquement
                alert(`🎉 Élève inscrit avec succès !\nMatricule généré : ${data.matricule}`);
                
                // Rechargement immédiat de la page pour rafraîchir le tableau du registre
                window.location.reload();

            } catch (error) {
                // Gestion et affichage des erreurs système ou réseau
                alert("Erreur d'inscription : " + error.message);
            } finally {
                // Restauration de l'état initial du bouton d'envoi
                btnSave.innerText = "💾 Enregistrer l'étudiant";
                btnSave.disabled = false;
            }
        });
    }


    // ========================================================
    // 2. LOGIQUE DE REDIRECTION DES BOUTONS DE FACTURATION
    // ========================================================
    // Cible toutes les actions de facturation présentes dans le tableau
    const actionsTable = document.getElementById('students-table-body');

    if (actionsTable) {
        actionsTable.addEventListener('click', function (e) {
            // Recherche si l'élément cliqué (ou son parent) correspond au lien ou bouton "Facture"
            const targetLink = e.target.closest('.btn-table-action');
            
            if (targetLink) {
                e.preventDefault(); // Bloque le comportement brut du lien HTML

                // Récupération de l'adresse brute définie dans le code HTML (ex: /facture/?matricule=MAT-2026-01)
                const urlCible = targetLink.getAttribute('href');

                if (urlCible) {
                    // Nettoyage et redirection forcée vers le chemin absolu pour éviter les erreurs de type 404
                    // Cela s'assure que le navigateur vise précisément l'application Scolapay
                    window.location.href = urlCible;
                }
            }
        });
    }

});

/**
 * Fonction utilitaire optionnelle pour récupérer le jeton CSRF de Django si nécessaire
 */
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}