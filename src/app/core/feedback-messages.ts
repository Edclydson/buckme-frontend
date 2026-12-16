export type FeedbackLanguage = 'en' | 'es' | 'pt-BR';

type Message = readonly [title: string, detail: string];
type Translations = Record<FeedbackLanguage, Message>;

export const feedbackMessages = {
  signedIn: {
    en: ['Welcome back', 'Signed in as @{tag}. Your balance missed you. Your bills missed you more.'],
    es: ['Qué bueno que volviste', 'Sesión iniciada como @{tag}. Tu saldo te extrañó. Tus facturas, más.'],
    'pt-BR': ['Olha quem voltou', 'Você entrou como @{tag}. Seu saldo sentiu saudade. Seus boletos sentiram mais.'],
  },
  registered: {
    en: ['Account opened', 'We credited {amount} to @{tag}. Even a bank can have a moment of weakness.'],
    es: ['Cuenta abierta', 'Abonamos {amount} a @{tag}. Hasta un banco tiene sus momentos de debilidad.'],
    'pt-BR': ['Conta aberta', 'Creditamos {amount} para @{tag}. Até banco tem seus momentos de fraqueza.'],
  },
  transferSent: {
    en: ['BuckPix sent', '{amount} went to @{tag}. Funny how fast money travels when it leaves.'],
    es: ['BuckPix enviado', 'Enviamos {amount} a @{tag}. Qué rápido viaja el dinero cuando se va.'],
    'pt-BR': ['BuckPix enviado', '{amount} na conta de @{tag}. Impressionante como o dinheiro é rápido na hora de ir embora.'],
  },
  tierUp: {
    en: ['Tier upgraded', 'Your new Checking limit is {amount}. We now trust you with more of your own money.'],
    es: ['Subiste de nivel', 'Tu nuevo límite de cuenta es {amount}. Ya confiamos en que manejes más de tu propio dinero.'],
    'pt-BR': ['Você subiu de nível', 'Seu novo limite em conta é {amount}. Agora confiamos que você pode cuidar de mais do seu próprio dinheiro.'],
  },
  savingsDeposit: {
    en: ['Savings deposit complete', '{amount} tucked away. A rare win for the version of you who has to pay rent.'],
    es: ['Depósito en ahorros listo', 'Guardamos {amount}. Una victoria para tu yo que tiene que pagar el alquiler.'],
    'pt-BR': ['Depósito na poupança feito', 'Guardamos {amount}. Uma vitória rara para a versão de você que precisa pagar aluguel.'],
  },
  savingsWithdraw: {
    en: ['Savings withdrawn', '{amount} is back in Checking. So much for the five-year plan.'],
    es: ['Retiro de ahorros listo', '{amount} vuelve a tu cuenta. Hasta aquí llegó el plan a cinco años.'],
    'pt-BR': ['Saque da poupança feito', '{amount} voltou para a conta corrente. Durou pouco o plano de cinco anos.'],
  },
  vaultLocked: {
    en: ['Vault locked', 'Withdrawals are off. Your impulse purchases may appeal in writing.'],
    es: ['Caja de ahorros bloqueada', 'Retiros desactivados. Las compras impulsivas pueden reclamar por escrito.'],
    'pt-BR': ['Cofre trancado', 'Saques desativados. Compras por impulso podem recorrer por escrito.'],
  },
  vaultUnlocked: {
    en: ['Vault unlocked', 'Withdrawals are back. Try to remember what you called an emergency yesterday.'],
    es: ['Caja de ahorros desbloqueada', 'Ya puedes retirar. Acuérdate de lo que ayer llamabas una emergencia.'],
    'pt-BR': ['Cofre destrancado', 'Saques liberados. Tente lembrar o que você chamava de emergência ontem.'],
  },
  atmDeposit: {
    en: ['ATM deposit complete', '{amount} moved from your pocket to Checking. The machine says your jeans can breathe now.'],
    es: ['Depósito en cajero listo', 'Pasamos {amount} del bolsillo a tu cuenta. El cajero dice que tus vaqueros ya pueden respirar.'],
    'pt-BR': ['Depósito no caixa feito', '{amount} saiu do bolso e entrou na conta. O caixa avisa que seu jeans já pode respirar.'],
  },
  atmWithdraw: {
    en: ['Cash dispensed', '{amount} moved to Pocket Cash. For once a machine gave you money.'],
    es: ['Efectivo entregado', '{amount} pasó a tu bolsillo. Por una vez una máquina te dio dinero.'],
    'pt-BR': ['Dinheiro liberado', '{amount} foi para o bolso. Pela primeira vez uma máquina te deu dinheiro.'],
  },
  streetPayout: {
    en: ['Street payout collected', '{amount} added to Pocket Cash. The official paperwork is a thumbs-up.'],
    es: ['Pago callejero cobrado', 'Sumamos {amount} a tu efectivo. El trámite oficial fue un pulgar arriba.'],
    'pt-BR': ['Pagamento de rua recebido', '{amount} no bolso. A documentação oficial foi um joinha.'],
  },
  payoutClaimed: {
    en: ['Payout accepted', '{amount} from {name} credited to Checking. Somebody actually paid you back.'],
    es: ['Pago aceptado', 'Ingresamos {amount} de {name} en tu cuenta. Alguien sí cumplió su palabra.'],
    'pt-BR': ['Pagamento aceito', '{amount} de {name} na conta corrente. Alguém realmente cumpriu a promessa.'],
  },
  payoutDeclined: {
    en: ['Payout declined', 'You declined a payment from {name}. We checked the button twice.'],
    es: ['Pago rechazado', 'Rechazaste un pago de {name}. Revisamos el botón dos veces.'],
    'pt-BR': ['Pagamento recusado', 'Você recusou um pagamento de {name}. Conferimos o botão duas vezes.'],
  },
  cardCopied: {
    en: ['Card number copied', 'Saved to your clipboard. Please don’t paste it into the group chat.'],
    es: ['Número de tarjeta copiado', 'Guardado en el portapapeles. Por favor, no lo pegues en el chat del grupo.'],
    'pt-BR': ['Número do cartão copiado', 'Está na área de transferência. Só não cola no grupo da família.'],
  },
  cvvRotated: {
    en: ['New CVV ready', 'Your old code has retired after a brief and unremarkable career.'],
    es: ['Nuevo CVV listo', 'El código anterior se jubiló tras una carrera breve y sin distinciones.'],
    'pt-BR': ['Novo CVV pronto', 'O código antigo se aposentou depois de uma carreira curta e sem homenagens.'],
  },
  cardFrozen: {
    en: ['Card frozen', 'Charges are blocked. The mall is observing a minute of silence.'],
    es: ['Tarjeta bloqueada', 'Los cargos están bloqueados. El centro comercial guarda un minuto de silencio.'],
    'pt-BR': ['Cartão bloqueado', 'Compras bloqueadas. O shopping está fazendo um minuto de silêncio.'],
  },
  cardActive: {
    en: ['Card active', 'Charges are enabled again. Somewhere, a checkout button just lit up.'],
    es: ['Tarjeta activa', 'Los cargos vuelven a estar habilitados. En algún lugar se iluminó un botón de compra.'],
    'pt-BR': ['Cartão ativo', 'Compras liberadas. Em algum lugar, um botão de finalizar pedido acabou de acender.'],
  },
  cardLimit: {
    en: ['Card limit updated', 'Your new limit is {amount}. Think of it as a ceiling, not a to-do list.'],
    es: ['Límite de tarjeta actualizado', 'Tu nuevo límite es {amount}. Es un techo, no una lista de pendientes.'],
    'pt-BR': ['Limite do cartão atualizado', 'Seu novo limite é {amount}. É um teto, não uma meta.'],
  },
  unavailable: {
    en: ['Operation failed', 'BuckMe couldn’t confirm the operation. Check your activity before trying again. Apparently even computers have rough days.'],
    es: ['Operación fallida', 'BuckMe no pudo confirmar la operación. Revisa tus movimientos antes de volver a intentar. Hasta las máquinas tienen malos días.'],
    'pt-BR': ['A operação falhou', 'O BuckMe não conseguiu confirmar a operação. Confira suas movimentações antes de tentar de novo. Até máquina tem dia ruim.'],
  },
  offline: {
    en: ['Connection lost', 'Check your connection. Our branch in the cloud is currently just a cloud.'],
    es: ['Conexión perdida', 'Revisa tu conexión. Nuestra sucursal en la nube ahora mismo es solo una nube.'],
    'pt-BR': ['Sem conexão', 'Confira sua internet. Nossa agência na nuvem virou só nuvem.'],
  },
  clipboardError: {
    en: ['Copy failed', 'Your browser denied clipboard access. Even copy and paste has a bouncer now.'],
    es: ['No se pudo copiar', 'El navegador bloqueó el portapapeles. Hasta copiar y pegar tiene portero.'],
    'pt-BR': ['Não deu para copiar', 'O navegador bloqueou a área de transferência. Até o copiar e colar ganhou segurança na porta.'],
  },
  INVALID_CREDENTIALS: {
    en: ['Sign-in denied', 'Check your email or BuckTag and password. Confidence isn’t a credential.'],
    es: ['Acceso denegado', 'Revisa el correo o BuckTag y la contraseña. La confianza no es una credencial.'],
    'pt-BR': ['Acesso negado', 'Confira seu e-mail ou BuckTag e a senha. Autoconfiança não vale como credencial.'],
  },
  VALIDATION_ERROR: {
    en: ['Check your entries', 'Something in the form needs fixing. The robot insists it’s the paperwork.'],
    es: ['Revisa los datos', 'Hay un dato que corregir en el formulario. El robot insiste en que es culpa del papeleo.'],
    'pt-BR': ['Confira os dados', 'Tem algo para corrigir no formulário. O robô jura que a culpa é da papelada.'],
  },
  INVALID_AMOUNT: {
    en: ['Invalid amount', 'Enter a positive amount. Even in Leonida, zero dollars buys zero dollars.'],
    es: ['Importe inválido', 'Ingresa un importe positivo. Incluso en Leonida, cero dólares compran cero dólares.'],
    'pt-BR': ['Valor inválido', 'Informe um valor positivo. Até em Leonida, zero dólares compram zero dólares.'],
  },
  EMAIL_IN_USE: {
    en: ['Email already registered', 'Try signing in. Your inbox has already done the paperwork.'],
    es: ['Correo ya registrado', 'Prueba iniciar sesión. Tu bandeja de entrada ya hizo el papeleo.'],
    'pt-BR': ['E-mail já cadastrado', 'Tente entrar na conta. Seu e-mail já passou pela burocracia.'],
  },
  BUCKTAG_TAKEN: {
    en: ['BuckTag taken', 'Pick another handle. Apparently you have competition in the branding department.'],
    es: ['BuckTag ocupado', 'Elige otro nombre. Parece que tienes competencia en el departamento de marca.'],
    'pt-BR': ['BuckTag em uso', 'Escolha outro identificador. Parece que você tem concorrência no marketing.'],
  },
  RECIPIENT_NOT_FOUND: {
    en: ['Recipient not found', 'Check the BuckTag or email. Our psychic department is off today.'],
    es: ['Destinatario no encontrado', 'Revisa el BuckTag o el correo. Hoy descansa nuestro departamento de videntes.'],
    'pt-BR': ['Destinatário não encontrado', 'Confira o BuckTag ou o e-mail. Nosso departamento de vidência está de folga.'],
  },
  SELF_TRANSFER: {
    en: ['That’s your account', 'Use Buck Yourself to move money into savings. Sending yourself money is just paperwork with a mirror.'],
    es: ['Esa es tu cuenta', 'Usa Buck Yourself para ahorrar. Enviarte dinero es hacer papeleo frente al espejo.'],
    'pt-BR': ['Essa conta é sua', 'Use Buck Yourself para guardar na poupança. Mandar dinheiro para si é só burocracia na frente do espelho.'],
  },
  INSUFFICIENT_FUNDS: {
    en: ['Insufficient balance', 'Checking is short for this operation. Your optimism cleared. The money didn’t.'],
    es: ['Saldo insuficiente', 'No hay saldo suficiente en tu cuenta. Tu optimismo pasó. El dinero, no.'],
    'pt-BR': ['Saldo insuficiente', 'Falta saldo na conta corrente. Seu otimismo foi aprovado. O dinheiro, não.'],
  },
  INSUFFICIENT_SAVINGS: {
    en: ['Savings balance too low', 'There isn’t enough in the vault for this withdrawal. Future you is judging silently.'],
    es: ['Ahorros insuficientes', 'No hay suficiente en la caja para este retiro. Tu yo del futuro te juzga en silencio.'],
    'pt-BR': ['Saldo insuficiente na poupança', 'O cofre não tem saldo para esse saque. Seu eu do futuro está julgando em silêncio.'],
  },
  INSUFFICIENT_POCKET_CASH: {
    en: ['Not enough cash', 'There isn’t enough Pocket Cash to deposit. Lint has a terrible exchange rate.'],
    es: ['Falta efectivo', 'No tienes suficiente efectivo para depositar. La pelusa tiene un tipo de cambio terrible.'],
    'pt-BR': ['Falta dinheiro no bolso', 'Você não tem dinheiro no bolso para esse depósito. Fiapo tem uma cotação péssima.'],
  },
  SAVINGS_LOCKED: {
    en: ['Vault locked', 'Unlock Family Savings before withdrawing. Yesterday you was unusually persuasive.'],
    es: ['Caja de ahorros bloqueada', 'Desbloquéala antes de retirar. Tu yo de ayer fue sorprendentemente convincente.'],
    'pt-BR': ['Cofre trancado', 'Destranque a poupança antes de sacar. Seu eu de ontem foi surpreendentemente convincente.'],
  },
  CHECKING_LIMIT_EXCEEDED: {
    en: ['Checking limit reached', 'This would exceed your account tier’s cap. Even success needs an appointment.'],
    es: ['Límite de cuenta alcanzado', 'La operación superaría el tope de tu nivel. Hasta el éxito tiene que pedir cita.'],
    'pt-BR': ['Limite da conta atingido', 'A operação passaria do teto do seu nível. Até o sucesso precisa agendar horário.'],
  },
  RECIPIENT_LIMIT_EXCEEDED: {
    en: ['Recipient limit reached', 'This BuckPix would put their Checking over its cap. Generosity has office hours.'],
    es: ['Límite del destinatario alcanzado', 'Este BuckPix superaría el tope de su cuenta. La generosidad tiene horario de oficina.'],
    'pt-BR': ['Limite do destinatário atingido', 'Esse BuckPix passaria do teto da conta de destino. A generosidade tem horário comercial.'],
  },
  POCKET_LIMIT_EXCEEDED: {
    en: ['Pockets full', 'Deposit some cash at an ATM first. Your jeans have filed a formal complaint.'],
    es: ['Bolsillos llenos', 'Primero deposita algo de efectivo en un cajero. Tus vaqueros presentaron una queja formal.'],
    'pt-BR': ['Bolsos cheios', 'Deposite dinheiro no caixa primeiro. Seu jeans abriu uma reclamação formal.'],
  },
  PAYOUT_TOO_HIGH: {
    en: ['Street payout over the cap', 'The maximum per payout is {amount}. The street has an accounting department now.'],
    es: ['El pago supera el máximo', 'El máximo por pago es {amount}. Ahora la calle tiene departamento de contabilidad.'],
    'pt-BR': ['Pagamento acima do teto', 'O máximo por pagamento é {amount}. A rua agora tem departamento contábil.'],
  },
  CARD_LIMIT_EXCEEDS_TIER: {
    en: ['Card limit rejected', 'Choose an amount within your Checking tier’s cap. Even virtual plastic has boundaries.'],
    es: ['Límite de tarjeta rechazado', 'Elige un importe dentro del tope de tu cuenta. Hasta el plástico virtual tiene sus límites.'],
    'pt-BR': ['Limite do cartão recusado', 'Escolha um valor dentro do teto da conta. Até plástico virtual tem limite.'],
  },
  ALREADY_RESOLVED: {
    en: ['Payout already processed', 'Refresh the list. We checked and déjà vu doesn’t pay twice.'],
    es: ['Pago ya procesado', 'Actualiza la lista. Confirmamos que un déjà vu no paga dos veces.'],
    'pt-BR': ['Pagamento já processado', 'Atualize a lista. Confirmamos que déjà-vu não paga duas vezes.'],
  },
  PENDING_NOT_FOUND: {
    en: ['Payout unavailable', 'Refresh your pending payments. This one appears to have left without saying goodbye.'],
    es: ['Pago no disponible', 'Actualiza los pagos pendientes. Parece que este se fue sin despedirse.'],
    'pt-BR': ['Pagamento indisponível', 'Atualize os pagamentos pendentes. Parece que este saiu sem se despedir.'],
  },
  ACCOUNT_NOT_FOUND: {
    en: ['Account not found', 'Sign in again and check your activity. The filing cabinet is looking suspiciously innocent.'],
    es: ['Cuenta no encontrada', 'Vuelve a iniciar sesión y revisa tus movimientos. El archivador se hace el inocente.'],
    'pt-BR': ['Conta não encontrada', 'Entre novamente e confira suas movimentações. O arquivo está se fazendo de inocente.'],
  },
  CARD_NOT_FOUND: {
    en: ['Card not found', 'Reload your card page. Even virtual plastic can go missing.'],
    es: ['Tarjeta no encontrada', 'Recarga la página de la tarjeta. Hasta el plástico virtual se pierde.'],
    'pt-BR': ['Cartão não encontrado', 'Recarregue a página do cartão. Até plástico virtual se perde.'],
  },
} satisfies Record<string, Translations>;

export type FeedbackKey = keyof typeof feedbackMessages;

export const statusMessages = {
  atmYourAccount: { en: 'Your account', es: 'Tu cuenta', 'pt-BR': 'Sua conta' },
  atmBalance: { en: 'Checking balance', es: 'Saldo de la cuenta', 'pt-BR': 'Saldo em conta' },
  atmChooseOperation: {
    en: 'Choose an operation.',
    es: 'Elige una operación.',
    'pt-BR': 'Escolha uma operação.',
  },
  atmMenuDeposit: { en: 'Deposit', es: 'Depositar', 'pt-BR': 'Depositar' },
  atmMenuWithdraw: { en: 'Withdraw', es: 'Retirar', 'pt-BR': 'Sacar' },
  atmMenuTransactions: { en: 'Transactions', es: 'Transacciones', 'pt-BR': 'Transações' },
  atmMenuExit: { en: 'Exit ATM', es: 'Salir', 'pt-BR': 'Sair' },
  atmMenuBack: { en: 'ATM menu', es: 'Menú del cajero', 'pt-BR': 'Menu do caixa' },
  atmBack: { en: 'Back', es: 'Volver', 'pt-BR': 'Voltar' },
  atmConfirm: { en: 'Confirm', es: 'Confirmar', 'pt-BR': 'Confirmar' },
  atmDepositAmount: {
    en: 'Choose how much to deposit.',
    es: 'Elige cuánto deseas depositar.',
    'pt-BR': 'Escolha a quantia que deseja depositar.',
  },
  atmCheckingLimit: { en: 'Account limit', es: 'Límite de la cuenta', 'pt-BR': 'Limite da conta' },
  atmMaximum: { en: 'Maximum', es: 'Máximo', 'pt-BR': 'Máximo' },
  atmDecreaseAmount: { en: 'Decrease amount', es: 'Reducir el importe', 'pt-BR': 'Diminuir valor' },
  atmIncreaseAmount: { en: 'Increase amount', es: 'Aumentar el importe', 'pt-BR': 'Aumentar valor' },
  atmTransactionComplete: {
    en: 'ATM transaction complete',
    es: 'Operación del cajero completada',
    'pt-BR': 'Operação no caixa concluída',
  },
  atmThankYou: {
    en: 'Thank you for trusting BuckMe.',
    es: 'Gracias por confiar en BuckMe.',
    'pt-BR': 'Obrigado por confiar no BuckMe.',
  },
  atmAccountUnavailable: {
    en: 'The ATM couldn’t load your account.',
    es: 'El cajero no pudo cargar tu cuenta.',
    'pt-BR': 'O caixa não conseguiu carregar sua conta.',
  },
  atmRetry: { en: 'Try again', es: 'Reintentar', 'pt-BR': 'Tentar novamente' },
  welcome: {
    en: 'A bank that understands you. Our legal team asked us to stop there.',
    es: 'Un banco que te entiende. El equipo legal nos pidió que no dijéramos más.',
    'pt-BR': 'Um banco que entende você. O jurídico pediu para a gente parar por aí.',
  },
  connecting: {
    en: 'Connecting. Putting on our serious bank face…',
    es: 'Conectando. Ya ponemos cara de banco serio…',
    'pt-BR': 'Conectando. Só um segundo para fazer cara de banco sério…',
  },
  registering: {
    en: 'Opening your account. Enjoy the brief silence before the bills.',
    es: 'Abriendo tu cuenta. Disfruta el silencio antes de las facturas.',
    'pt-BR': 'Abrindo a conta. Aproveite o silêncio antes dos boletos.',
  },
  movingMoney: {
    en: 'Moving your money. It’s already packed.',
    es: 'Moviendo tu dinero. Ya tiene la maleta lista.',
    'pt-BR': 'Movendo seu dinheiro. Ele já está de mala pronta.',
  },
  loadingLedger: {
    en: 'Loading your ledger. No judgment from the spreadsheet.',
    es: 'Cargando movimientos. La hoja de cálculo no te juzga.',
    'pt-BR': 'Carregando o extrato. A planilha não julga.',
  },
  emptyLedger: {
    en: 'No transactions for this filter. The spreadsheet can take the afternoon off.',
    es: 'No hay movimientos para este filtro. La hoja de cálculo se toma la tarde libre.',
    'pt-BR': 'Nenhuma movimentação com esse filtro. A planilha ganhou a tarde de folga.',
  },
  emptyActivity: {
    en: 'No transactions yet. Your money is having a quiet day.',
    es: 'Todavía no hay movimientos. Tu dinero se tomó el día con calma.',
    'pt-BR': 'Ainda sem movimentações. Seu dinheiro tirou um dia tranquilo.',
  },
  loadingCard: {
    en: 'Loading your virtual card. Please imagine the sound of plastic.',
    es: 'Cargando tu tarjeta virtual. Imagina el sonido del plástico.',
    'pt-BR': 'Carregando o cartão virtual. Faça de conta que ouviu o barulho do plástico.',
  },
  loadingPayouts: {
    en: 'Checking pending payments. Maybe somebody remembered.',
    es: 'Consultando pagos pendientes. Quizá alguien se acordó.',
    'pt-BR': 'Consultando pagamentos pendentes. Vai que alguém lembrou.',
  },
  emptyPayouts: {
    en: 'No pending payments. Apparently everyone is still thinking about it.',
    es: 'No hay pagos pendientes. Parece que todos se lo siguen pensando.',
    'pt-BR': 'Sem pagamentos pendentes. Pelo visto, todo mundo ainda está pensando no assunto.',
  },
  loadingAccount: {
    en: 'Loading your account. We’re asking the numbers to behave.',
    es: 'Cargando tu cuenta. Les pedimos a los números que se porten bien.',
    'pt-BR': 'Carregando a conta. Pedimos aos números que se comportem.',
  },
} satisfies Record<string, Record<FeedbackLanguage, string>>;
