;;; pilaweb-mode.el --- Modo mayor para pila-web -*- lexical-binding: t; -*-

;; Version: 0.2
;; Package-Requires: ((emacs "26.1"))
;; Keywords: languages

;;; Commentary:

;; Resaltado, indentación, comentarios, imenu y autocompletado para
;; pila-web, el lenguaje concatenativo de secuenciador-pixelar.
;; La sintaxis sigue a `tokenizar' y `pasos' de docs/js/pila/maquina.js.
;;
;; Instalación:
;;   (add-to-list 'load-path "~/.emacs.d/lisp")
;;   (require 'pilaweb-mode)

;;; Code:

(require 'seq)

(defgroup pilaweb nil
  "Edición de código pila-web."
  :group 'languages
  :prefix "pilaweb-")

(defcustom pilaweb-indent-offset 2
  "Espacios por nivel dentro de [ ... ] y de : ... ;"
  :type 'integer
  :safe #'integerp)

(defcustom pilaweb-avisar-desconocidas t
  "Si no es nil, marcar las palabras en MAYÚSCULAS que no se conocen.
Es el mismo criterio con el que avisa el intérprete."
  :type 'boolean
  :safe #'booleanp)


;;; Caras

(defface pilaweb-definicion-publica-face
  '((t :inherit font-lock-function-name-face :weight bold))
  "Nombre de una palabra pública, definida con ::"
  :group 'pilaweb)


;;; Vocabulario
;; Para agregar una palabra nueva, sumarla al grupo que corresponda.

(defconst pilaweb-grupos
  '((font-lock-keyword-face
     "SI" "SINO" "CADA" "NOCADA" "NOCADAT" "PARAR" "LUEGO" "HACIA" "WAIT" "EJEC")
    (font-lock-builtin-face
     ;; pila
     "DUP" "DRP" "SWP" "ROT" "OVR"
     ;; cuentas, comparaciones y lógica
     "SUM" "RES" "MUL" "DIV" "MOD" "=" "<>" "<" ">" "<=" ">=" "LAND" "LOR" "LNOT"
     "AND" "OR" "XOR" "NAND" "NOT" "SHL" "SHR"
     "FSIN" "FCOS" "FTAN" "FLOG" "FEXP" "FPOW" "FROOT" "FABS"
     ;; datos y valores
     "AZAR" "AZARS" "ELEG" "NOTA" "," "SPLIT" "VAL" "VALSET" "ENVSET" "ENV" "P" "N" "POS" "DECIR")
    (font-lock-type-face
     ;; parámetros de la pista
     "ZOOM" "GRIS" "PINCEL" "ONDA" "FREC" "GLIS" "CICLO" "FADE" "ATQ" "CAI" "AMP"
     "PAN" "INI" "FLTR" "CUT" "Q" "TIME" "FDBK" "MIX" "SALA" "COLA" "SAT")
    (font-lock-function-name-face
     ;; acciones sobre pistas
     "NVO" "FOC" "DEL" "DELT" "ID" "COPY" "MOV" "MAT" "COL" "FIL" "DATOS" "PIX"
     "CLRGRI" "RELLENAR" "ROTAR" "PLAY" "STOP" "REV" "MUTE" "SOLO" "CTRL" "CTRLT" "CTRLA"
     "CAB" "PLAYT" "CERO" "IDS" "_IDS")
    (font-lock-preprocessor-face
     ;; global, audios, proyecto e interfaz
     "LIB" "VOL" "SYNC" "RELOJ" "CMPUMB" "CMPPRO" "REC" "RATE" "RECNAME"
     "CARGAR" "SLURP" "SLURPLIST" "BANCO" "CLRAUD" "CLRAUDT" "AUDIOS"
     "_GET" "_GETT" "_LC" "AYU" "ZEN" "MENUG" "MENUC"
     "PRJLOAD" "PRJNAME" "CODLOAD" "CODNAME"
     ;; apariencia
     "TEMA" "APARIENCIA" "TONO" "SATURA" "FONDO" "TEXTO" "ACENTO" "ACENTOS"
     "ACENTOL" "TINTE" "ETONO" "ELUZ" "CTONO" "CLUZ" "HTONO" "HLUZ" "LETRAC"
     "LETRAUI" "REDONDO" "AIRE"))
  "Palabras de pila-web agrupadas por la cara con que se resaltan.")

(defconst pilaweb-opciones
  '("sine" "triangle" "square" "sawtooth" "white" "pink" "brown"
    "off" "lp" "hp" "bp")
  "Valores de ONDA y FILTRO.")

(defconst pilaweb--tabla
  (let ((tabla (make-hash-table :test #'equal)))
    (dolist (grupo pilaweb-grupos)
      (dolist (palabra (cdr grupo))
        (puthash palabra (car grupo) tabla)))
    (dolist (opcion pilaweb-opciones)
      (puthash opcion 'font-lock-constant-face tabla))
    tabla)
  "Tabla de palabra a cara.")

(defconst pilaweb--token-re "[^][\" \t\n\r\f]+"
  "Un token: corta en espacios, corchetes y comillas.")

(defconst pilaweb--numero-re
  (concat "\\`\\(?:-?\\(?:[0-9]+\\(?:[._][0-9]*\\)?\\|[._][0-9]+\\)"
          "\\|~[0-9a-fA-F]+"            ; hexadecimal
          "\\|[0-9]+x[0-9]+\\)\\'")     ; tamaño de matriz
  "Números y tamaños.")


;;; Sintaxis

(defvar pilaweb-mode-syntax-table
  (let ((st (make-syntax-table)))
    (dolist (c (string-to-list "!#$%&'*+,-./:;<=>?@^_`{}()~|"))
      (modify-syntax-entry c "_" st))
    (modify-syntax-entry ?\\ "_" st)    ; no hay escapes en las cadenas
    (modify-syntax-entry ?\[ "(]" st)
    (modify-syntax-entry ?\] ")[" st)
    (modify-syntax-entry ?\" "\"" st)
    (modify-syntax-entry ?\n ">" st)
    st))

(defun pilaweb--inicio-de-token-p (pos)
  "No nil si en POS puede empezar un token."
  (or (= pos (point-min))
      (memq (char-before pos) '(?\s ?\t ?\n ?\r ?\f ?\[ ?\] ?\"))))

(defun pilaweb--propertize (inicio fin)
  "Marcar los comentarios entre INICIO y FIN.
Un | inicia comentario solo al principio de un token."
  (goto-char inicio)
  (let ((estado (syntax-ppss)))
    (when (eq (nth 7 estado) 'syntax-table)   ; dentro de un bloque |- -|
      (goto-char (nth 8 estado))))
  (while (and (< (point) fin) (search-forward "|" fin t))
    (let* ((pos (1- (point)))
           (estado (save-excursion (syntax-ppss pos))))
      (when (and (not (nth 3 estado))
                 (not (nth 4 estado))
                 (pilaweb--inicio-de-token-p pos))
        (if (eq (char-after) ?-)
            (progn
              (put-text-property pos (1+ pos) 'syntax-table (string-to-syntax "!"))
              (forward-char 1)
              (when (search-forward "-|" nil t)
                (put-text-property (1- (point)) (point)
                                   'syntax-table (string-to-syntax "!"))))
          (put-text-property pos (1+ pos) 'syntax-table (string-to-syntax "<")))))))


;;; Resaltado

(defvar-local pilaweb--definidas nil
  "Cache (TICK . TABLA) de las palabras definidas en el buffer.")

(defun pilaweb--en-codigo-p (pos)
  "No nil si POS no está dentro de una cadena ni de un comentario."
  (save-excursion
    (save-match-data
      (not (nth 8 (syntax-ppss pos))))))

(defun pilaweb--definiciones ()
  "Devolver las definiciones del buffer como (NOMBRE POSICIÓN PÚBLICA).
PÚBLICA no es nil si se definió con ::"
  (save-excursion
    (save-restriction
      (widen)
      (syntax-propertize (point-max))
      (goto-char (point-min))
      (let ((case-fold-search nil) lista)
        (while (re-search-forward
                (concat "\\(::?\\)[ \t\n]+\\(" pilaweb--token-re "\\)") nil t)
          (let ((pos (match-beginning 0))
                (publica (equal (match-string 1) "::")))
            (when (and (pilaweb--inicio-de-token-p pos)
                       (pilaweb--en-codigo-p pos))
              (push (list (match-string-no-properties 2) (match-beginning 2)
                          publica)
                    lista))))
        (nreverse lista)))))

(defun pilaweb--definida-p (palabra)
  "No nil si PALABRA está definida en el buffer."
  (let ((tick (buffer-chars-modified-tick)))
    (unless (eql (car pilaweb--definidas) tick)
      (let ((tabla (make-hash-table :test #'equal)))
        (save-match-data
          (dolist (d (pilaweb--definiciones))
            (puthash (car d) t tabla)))
        (setq pilaweb--definidas (cons tick tabla))))
    (gethash palabra (cdr pilaweb--definidas))))

(defun pilaweb--cara (palabra)
  "Cara que corresponde a PALABRA, o nil."
  (let ((case-fold-search nil))
    (cond
     ((member palabra '(":" "::" ";")) 'font-lock-keyword-face)
     ;; una definición propia tiene prioridad, como en el intérprete
     ((pilaweb--definida-p palabra) 'font-lock-function-name-face)
     ((gethash palabra pilaweb--tabla))
     ((string-match-p pilaweb--numero-re palabra) 'font-lock-constant-face)
     ((and pilaweb-avisar-desconocidas
           (string-match-p "\\`[A-ZÁÉÍÓÚÑ_]\\{2,\\}[0-9]*\\'" palabra))
      'font-lock-warning-face))))

(defvar pilaweb--cara-actual nil)

(defun pilaweb--buscar-token (limite)
  "Buscar hasta LIMITE el siguiente token que haya que resaltar."
  (let (hallado)
    (while (and (not hallado) (re-search-forward pilaweb--token-re limite t))
      (when (pilaweb--en-codigo-p (match-beginning 0))
        (setq pilaweb--cara-actual
              (pilaweb--cara (match-string-no-properties 0))
              hallado (and pilaweb--cara-actual t))))
    hallado))

(defconst pilaweb-font-lock-keywords
  `((,(concat "\\(?:^\\|[][ \t\"]\\)::[ \t]+\\(" pilaweb--token-re "\\)")
     1 'pilaweb-definicion-publica-face)
    (,(concat "\\(?:^\\|[][ \t\"]\\):[ \t]+\\(" pilaweb--token-re "\\)")
     1 'font-lock-variable-name-face)
    (pilaweb--buscar-token 0 pilaweb--cara-actual)
    ("[][]" . 'font-lock-keyword-face)))


;;; Indentación

(defun pilaweb--definicion-abierta (pos)
  "Posición del : o :: sin cerrar antes de POS, o nil."
  (save-excursion
    (goto-char pos)
    (let (hallado)
      (while (and (not hallado) (re-search-backward "[:;]" nil t))
        (when (and (eq (char-after) ?:) (eq (char-before) ?:))
          (backward-char))              ; estaba en el segundo : de ::
        (when (and (pilaweb--inicio-de-token-p (point))
                   (looking-at-p "\\(?:::?\\|;\\)\\(?:[] \t\n\r[\"]\\|\\'\\)")
                   (pilaweb--en-codigo-p (point)))
          (setq hallado (point))))
      (and hallado (eq (char-after hallado) ?:) hallado))))

(defun pilaweb--indentacion-de (pos)
  "Indentación de la línea que contiene POS."
  (save-excursion
    (goto-char pos)
    (current-indentation)))

(defun pilaweb--calcular-indentacion ()
  "Columna para la línea actual, o nil si no hay que tocarla."
  (save-excursion
    (back-to-indentation)
    (let* ((inicio (line-beginning-position))
           (estado (save-excursion (syntax-ppss inicio))))
      (unless (nth 8 estado)            ; dentro de cadena o comentario
        (let* ((corchete (nth 1 estado))
               (definicion (pilaweb--definicion-abierta inicio))
               (abre (cond ((and corchete definicion) (max corchete definicion))
                           (t (or corchete definicion)))))
          (cond
           ((eq (char-after) ?\])
            (if corchete (pilaweb--indentacion-de corchete) 0))
           ((and definicion (looking-at-p ";\\(?:[] \t[\"]\\|$\\)"))
            (pilaweb--indentacion-de definicion))
           ;; un : nuevo nunca va indentado
           ((looking-at-p "::?\\(?:[ \t]\\|$\\)") 0)
           (abre (+ (pilaweb--indentacion-de abre) pilaweb-indent-offset))
           (t 0)))))))

(defun pilaweb-indent-line ()
  "Indentar la línea actual como código pila-web."
  (interactive)
  (let ((columna (pilaweb--calcular-indentacion)))
    (if (null columna)
        'noindent
      (if (<= (current-column) (current-indentation))
          (indent-line-to columna)
        (save-excursion (indent-line-to columna))))))


;;; Imenu y autocompletado

(defun pilaweb--imenu ()
  "Índice de definiciones y pistas."
  (let (pistas)
    (save-excursion
      (goto-char (point-min))
      (let ((case-fold-search nil))
        (while (re-search-forward
                (concat "\\(" pilaweb--token-re "\\)[ \t]+NVO\\_>") nil t)
          (when (pilaweb--en-codigo-p (match-beginning 1))
            (push (cons (match-string-no-properties 1) (match-beginning 1))
                  pistas)))))
    (let (publicas privadas)
      (dolist (d (pilaweb--definiciones))
        (if (nth 2 d)
            (push (cons (car d) (nth 1 d)) publicas)
          (push (cons (car d) (nth 1 d)) privadas)))
      (delq nil (list (and publicas (cons "Públicas" (nreverse publicas)))
                      (and privadas (cons "Privadas" (nreverse privadas)))
                      (and pistas (cons "Pistas" (nreverse pistas))))))))

(defun pilaweb-completion-at-point ()
  "Completar palabras conocidas y definidas en el buffer."
  (when (pilaweb--en-codigo-p (point))
    (let ((fin (point))
          (inicio (save-excursion
                    (skip-chars-backward "^][\" \t\n")
                    (point))))
      (when (< inicio fin)
        (list inicio fin
              (seq-uniq
               (append (mapcan (lambda (g) (copy-sequence (cdr g))) pilaweb-grupos)
                       pilaweb-opciones
                       (mapcar #'car (pilaweb--definiciones))))
              :exclusive 'no)))))


;;; Modo

;;;###autoload
(define-derived-mode pilaweb-mode prog-mode "Pila-web"
  "Modo mayor para el lenguaje pila-web."
  :syntax-table pilaweb-mode-syntax-table
  (setq-local comment-start "| ")
  (setq-local comment-end "")
  (setq-local comment-start-skip "|-?[ \t]*")
  (setq-local comment-use-syntax t)
  (setq-local parse-sexp-ignore-comments t)
  (setq-local syntax-propertize-function #'pilaweb--propertize)
  (setq-local font-lock-defaults '(pilaweb-font-lock-keywords))
  (setq-local font-lock-multiline t)
  (setq-local indent-line-function #'pilaweb-indent-line)
  (setq-local indent-tabs-mode nil)
  (setq-local electric-indent-chars
              (append '(?\] ?\;) electric-indent-chars))
  (setq-local imenu-create-index-function #'pilaweb--imenu)
  (add-hook 'completion-at-point-functions #'pilaweb-completion-at-point nil t))

;;;###autoload
(add-to-list 'auto-mode-alist '("\\.pila\\'" . pilaweb-mode))

(provide 'pilaweb-mode)
;;; pilaweb-mode.el ends here
