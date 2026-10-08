# Apuração de Investimento — Colocar o "Minha Nazareno" no Ar

**Data da apuração:** 21/09/2026
**Escopo:** publicação nas lojas (Google Play + App Store) + infraestrutura de API, banco de dados e mídia na AWS (região São Paulo), com segurança e escalabilidade.
**Carga dimensionada:** 400 usuários cadastrados · ~100 acessos simultâneos em pico.

---

## 1. Premissas

### 1.1 Câmbio e impostos
- Dólar em 21/09/2026: **R$ 5,15** (PTAX ~R$ 5,14–5,16 em setembro/2026).
- A AWS Brasil emite nota fiscal em BRL com impostos embutidos (ISS + PIS/COFINS). Para planejamento, aplicamos **+20% sobre o preço de tabela em USD**.
- **Fator de conversão usado: R$ 6,18 por US$ 1,00** (5,15 × 1,20).
- Taxas pagas em cartão internacional (Apple/Google/Expo) levam **IOF de 3,5%**.

### 1.2 Estado atual do projeto
O app (Expo/React Native, 33 telas) e o painel admin (React/Vite) estão prontos **com dados mockados em JSON**. Conforme `docs/plano-de-desenvolvimento-app-igreja.md`, **não existe backend, API nem banco de dados reais** — a camada `src/services/` foi desenhada para trocar o mock por chamadas HTTP.

> **Isso é o fator de custo mais relevante desta apuração.** A infraestrutura AWS é barata; o que pesa é construir a API que vai rodar nela. Ambos estão orçados abaixo, separadamente.

### 1.3 Arquitetura de referência
```
App (iOS/Android)  ──┐
Painel Admin (web) ──┤
                     ▼
        CloudFront + AWS WAF  (CDN, TLS, proteção OWASP)
                     ▼
        Application Load Balancer (HTTPS, 2 AZs)
                     ▼
        ECS Fargate (ARM/Graviton) — API Node.js, 2 tasks
                     ▼
   RDS PostgreSQL  ·  S3 (mídia)  ·  Cognito (auth)  ·  Secrets Manager
```
Segurança: banco em subnet privada sem IP público, tráfego só via security group da API; segredos no Secrets Manager; criptografia em repouso (KMS) e em trânsito (TLS 1.2+); WAF com regras gerenciadas; CloudTrail + CloudWatch para auditoria (exigência de LGPD, já que o app trata dados pessoais e contribuições financeiras).

---

## 2. Preços unitários AWS — região São Paulo (sa-east-1)

Valores extraídos da tabela oficial de preços da AWS (Price List API, arquivo de 17/09/2026):

| Recurso | Preço on-demand (USD) |
|---|---|
| RDS PostgreSQL `db.t4g.micro` Single-AZ | 0,034 /hora |
| RDS PostgreSQL `db.t4g.small` Single-AZ | 0,069 /hora |
| RDS PostgreSQL `db.t4g.small` Multi-AZ | 0,137 /hora |
| RDS PostgreSQL `db.t4g.medium` Single-AZ | 0,137 /hora |
| Fargate ARM — vCPU | 0,0557 /vCPU-hora |
| Fargate ARM — memória | 0,00612 /GB-hora |
| Application Load Balancer | 0,034 /hora + 0,011 /LCU-hora |
| S3 Standard | 0,0405 /GB-mês |
| EBS gp3 | 0,152 /GB-mês |
| EC2 `t4g.small` (Linux) | 0,0268 /hora |
| EC2 `t4g.medium` (Linux) | 0,0536 /hora |
| IPv4 público | 0,005 /hora |
| Cognito (até 10.000 usuários ativos/mês) | **grátis** |
| CloudFront (até 1 TB de saída/mês) | **grátis** (free tier permanente) |

---

## 3. Cenários de infraestrutura

### Cenário A — Enxuto / MVP produtivo ✅ *recomendado para o volume atual*

Dois containers da API em AZs diferentes (sem ponto único de falha na camada de aplicação), banco Single-AZ com backup automático (restauração em minutos), sem NAT Gateway (tasks em subnet pública com security group fechado + VPC Endpoints).

| Item | Dimensionamento | USD/mês |
|---|---|---|
| ECS Fargate (API) | 2 tasks ARM · 0,5 vCPU · 1 GB | 49,60 |
| Application Load Balancer | 1 ALB + ~1 LCU médio | 33,00 |
| RDS PostgreSQL | `db.t4g.small` Single-AZ | 50,37 |
| Armazenamento RDS + backup | 50 GB gp3 + snapshots | 14,50 |
| S3 (imagens, devocionais, pregações) | 100 GB + requisições | 5,00 |
| CloudFront | ~200 GB (dentro do free tier) | 3,00 |
| AWS WAF | 1 Web ACL + regras gerenciadas | 13,00 |
| CloudWatch (logs, métricas, alarmes) | — | 10,00 |
| Route 53 + Secrets Manager + ECR + KMS | — | 5,00 |
| Amazon Cognito | 400 MAU (free tier 10.000) | 0,00 |
| Transferência de dados e folga | — | 10,00 |
| **Total** | | **≈ US$ 194** |

**≈ R$ 1.200 / mês · R$ 14.400 / ano**

### Cenário B — Alta disponibilidade plena

Banco Multi-AZ (failover automático, sem perda de dados), NAT Gateway dedicado, ambiente de homologação separado, observabilidade completa.

| Item | Dimensionamento | USD/mês |
|---|---|---|
| ECS Fargate (API) | 2 tasks ARM · 1 vCPU · 2 GB | 99,20 |
| Application Load Balancer | 1 ALB | 35,00 |
| RDS PostgreSQL | `db.t4g.small` **Multi-AZ** | 100,01 |
| Armazenamento RDS + backup | 100 GB gp3 + snapshots | 29,00 |
| NAT Gateway | 1 unidade + tráfego | 73,00 |
| S3 + CloudFront | 200 GB + 300 GB | 19,00 |
| WAF + Shield Standard | — | 15,00 |
| CloudWatch + X-Ray | — | 20,00 |
| Route 53, Secrets, KMS, ECR | — | 8,00 |
| Ambiente de homologação (reduzido) | Fargate 1 task + RDS micro | 60,00 |
| **Total** | | **≈ US$ 458** |

**≈ R$ 2.830 / mês · R$ 34.000 / ano**

### Cenário C — Mínimo viável (não recomendado)

1 EC2 `t4g.small` com API em Docker + RDS `db.t4g.micro`, sem load balancer, sem WAF, sem redundância.

**≈ US$ 70/mês ≈ R$ 430 / mês · R$ 5.200 / ano**

> Atende tecnicamente 100 usuários simultâneos, mas qualquer manutenção ou falha derruba o app inteiro, e não há proteção de borda. Só faz sentido como piloto de curtíssimo prazo.

### A capacidade é suficiente?
Sim, com folga. 100 sessões simultâneas em um app de conteúdo (leitura de avisos, eventos, devocionais) geram tipicamente **5 a 20 requisições por segundo**. Duas tasks Fargate de 0,5 vCPU com Node.js atendem essa faixa com utilização abaixo de 20%, e o `db.t4g.small` (2 vCPU / 2 GB) opera com poucas dezenas de conexões. O auto scaling do ECS absorve picos (ex.: notificação push disparada no culto, que concentra acessos em 2–3 minutos) sem intervenção manual.

### Como reduzir 30–40% da conta
- **Savings Plans / Reserved Instances de 1 ano** no RDS e no Fargate: economia de 30% a 40% com compromisso de uso.
- **Créditos AWS do Free Tier**: desde 15/07/2025 contas novas não recebem mais as 750h/mês de RDS e ALB do modelo antigo — recebem **US$ 100 em créditos (até US$ 200 concluindo tarefas de onboarding), válidos por 12 meses**. No Plano Gratuito a conta é encerrada automaticamente após 6 meses ou quando os créditos acabam, o que vier primeiro; por isso, para produção, abrir a conta já no **Plano Pago**.
- **Créditos AWS para organizações sem fins lucrativos** (programa AWS Nonprofit / TechSoup): pode cobrir integralmente o primeiro ano de infraestrutura para igrejas e ONGs registradas.

---

## 4. Publicação nas lojas

| Item | Valor original | R$ (com IOF 3,5%) | Recorrência |
|---|---|---|---|
| **Apple Developer Program** | US$ 99,00 | **R$ 528** | anual |
| **Google Play Console** | US$ 25,00 | **R$ 133** | pagamento único |
| Domínio `.com.br` (registro.br) | R$ 40,00 | **R$ 40** | anual |
| Certificado SSL (AWS ACM) | — | **R$ 0** | — |
| **Total ano 1** | | **R$ 701** | |
| **Total anos seguintes** | | **R$ 568** | |

**Observações operacionais:**
- Conta Apple em nome da igreja (pessoa jurídica) exige **número D-U-N-S** — gratuito, mas leva de 5 a 14 dias. Vale iniciar esse pedido antes de tudo.
- A Google Play exige, para contas novas, **teste fechado com 12 testadores por 14 dias** antes da publicação aberta — planejar ~3 semanas extras no cronograma.
- Não há comissão de loja sobre as contribuições: doações e dízimos a organizações sem fins lucrativos podem ser processados por meio externo (Pix), fora do in-app purchase.

### Build e distribuição (Expo EAS)
| Opção | Custo |
|---|---|
| EAS Free (30 builds/mês, fila compartilhada) | R$ 0 |
| EAS Starter (US$ 19/mês) | R$ 117 / mês |
| Build local em máquina própria (`eas build --local`) | R$ 0 (exige um Mac para iOS) |

Para uma igreja com ciclo de releases mensal, o **plano gratuito é suficiente**; considere o Starter apenas se o tempo de fila atrapalhar.

---

## 5. Custos operacionais recorrentes fora da AWS

| Item | Estimativa mensal | Observação |
|---|---|---|
| **Gateway Pix** (tela de Dízimos) | **0,99% do valor arrecadado** | Faixa de mercado 2026: 0,50% a 1,45%. Em R$ 50.000/mês arrecadados ≈ R$ 495/mês. Sem mensalidade nos gateways de fintech. |
| **SMS de verificação (OTP)** | R$ 80 – 150 | ~R$ 0,35/SMS no Brasil. Alternativa: OTP por e-mail ou WhatsApp reduz a quase zero. |
| **Push notifications** | R$ 0 | FCM (Android), APNs (iOS) e Expo Push são gratuitos. |
| **Monitoramento de erros** (Sentry free) | R$ 0 | Plano gratuito atende esse volume. |

---

## 6. Desenvolvimento do backend (investimento único)

O app hoje consome 11 arquivos de serviço lendo JSON local. Para ir ao ar é preciso construir a contrapartida real:

| Frente | Escopo |
|---|---|
| API REST + modelagem PostgreSQL | 11 domínios: usuários, avisos, eventos, grupos, ministérios/escalas, estudos/devocionais/pregações, contribuições, campanhas, notificações, versículos, favoritos |
| Autenticação | Cognito + verificação por telefone (OTP) + refresh token + biometria no dispositivo |
| Integração Pix | Geração de cobrança, QR Code, webhook de confirmação com validação de assinatura, conciliação |
| Push notifications | Registro de tokens, segmentação, agendamento |
| Painel admin | Troca dos mocks por API + RBAC (perfis administrativos) + upload de mídia |
| Infraestrutura como código | Terraform/CDK, pipeline CI/CD, ambientes de homologação e produção |
| LGPD | Política de privacidade, consentimento, exclusão de conta, logs de auditoria |

**Estimativa: 400 a 700 horas.**

| Modelo | Valor |
|---|---|
| Desenvolvedor pleno/sênior autônomo (R$ 120/h) | R$ 48.000 – 84.000 |
| Agência / software house (R$ 180/h) | R$ 72.000 – 126.000 |
| Equipe interna | custo de alocação (~3 a 5 meses de 1 dev) |

---

## 7. Resumo do investimento

### Investimento inicial (antes do lançamento)
| Item | Valor |
|---|---|
| Desenvolvimento do backend + integrações | R$ 48.000 – 126.000 |
| Setup de infraestrutura AWS (IaC, redes, CI/CD, hardening) — se contratado à parte | R$ 6.000 – 12.000 |
| Contas de desenvolvedor Apple + Google + domínio | R$ 701 |
| **Total inicial** | **R$ 54.700 – 138.700** |

### Custo recorrente (Cenário A — recomendado)
| Item | Mensal | Anual |
|---|---|---|
| Infraestrutura AWS | R$ 1.200 | R$ 14.400 |
| Apple Developer Program | R$ 44 | R$ 528 |
| Domínio | R$ 3 | R$ 40 |
| SMS de verificação | R$ 100 | R$ 1.200 |
| EAS Build (plano gratuito) | R$ 0 | R$ 0 |
| **Subtotal fixo** | **R$ 1.347** | **R$ 16.168** |
| Gateway Pix (variável, 0,99%) | conforme arrecadação | — |

### Cenário completo de 12 meses
| | Ano 1 | Ano 2 em diante |
|---|---|---|
| **Mínimo** (Cenário C + dev autônomo) | R$ 53.900 | R$ 5.800 |
| **Recomendado** (Cenário A + dev autônomo) | R$ 64.900 | R$ 16.200 |
| **Robusto** (Cenário B + agência) | R$ 172.700 | R$ 36.000 |

> Com **Savings Plans de 1 ano** e os **créditos AWS para organizações sem fins lucrativos**, a linha de infraestrutura do Cenário A pode cair para a faixa de **R$ 500 a R$ 800/mês** — ou a zero no primeiro ano, se a igreja for elegível ao programa.

---

## 8. Recomendação

1. **Começar pelo Cenário A.** Ele já entrega redundância na aplicação, WAF, criptografia e backup automático — os requisitos de segurança que o app exige por tratar dados pessoais e contribuições. Multi-AZ no banco (Cenário B) é uma decisão que pode ser tomada depois, com um comando, sem refazer arquitetura.
2. **Solicitar créditos AWS para nonprofit e o número D-U-N-S imediatamente** — os dois têm prazo de análise e são o caminho crítico do cronograma.
3. **Avaliar OTP por e-mail/WhatsApp** no lugar de SMS: elimina o único custo unitário recorrente relevante fora da AWS.
4. **Contratar Savings Plans só depois de 2–3 meses em produção**, quando o consumo real estiver medido — comprometer capacidade antes disso costuma custar mais caro.

---

## 9. Apêndice — Hospedagem pelo mínimo possível

Se a prioridade for o menor custo de hospedagem, a arquitetura muda de forma: em vez de serviços gerenciados separados, **uma única máquina roda tudo** (API Node.js + PostgreSQL + Nginx/TLS), com a mídia em armazenamento de objetos.

O caminho mais barato dentro da AWS é o **Amazon Lightsail**, e não EC2 — porque o pacote Lightsail já inclui IP fixo, disco e **transferência de dados**, que no EC2 em São Paulo é cobrada à parte a US$ 0,15/GB.

### Opção 1 — Mínimo absoluto (Lightsail 2 GB)

| Item | Especificação | USD/mês |
|---|---|---|
| Instância Lightsail | 2 GB RAM · 2 vCPU · 60 GB SSD · 3 TB transferência | 12,00 |
| Snapshots automáticos (backup diário) | ~40 GB incrementais a US$ 0,05/GB | 2,00 |
| Lightsail Object Storage (mídia) | 100 GB + 250 GB transferência | 3,00 |
| DNS (zona Lightsail) | 3 zonas gratuitas | 0,00 |
| TLS (Let's Encrypt via Certbot) | — | 0,00 |
| **Total** | | **US$ 17** |

**≈ R$ 105 / mês · R$ 1.260 / ano**

### Opção 2 — Mínimo confortável (Lightsail 4 GB) ✅ *o que eu de fato recomendo neste patamar*

| Item | Especificação | USD/mês |
|---|---|---|
| Instância Lightsail | 4 GB RAM · 2 vCPU · 80 GB SSD · 4 TB transferência | 24,00 |
| Snapshots automáticos | ~60 GB incrementais | 3,00 |
| Lightsail Object Storage | 100 GB | 3,00 |
| **Total** | | **US$ 30** |

**≈ R$ 185 / mês · R$ 2.230 / ano**

Com 2 GB de RAM, PostgreSQL e Node.js disputam memória e o pico de 100 simultâneos fica apertado (risco de o kernel matar um dos processos). Com 4 GB há folga real — **US$ 12 a mais por mês compram a diferença entre "deve aguentar" e "aguenta"**.

### Opção 3 — Mínimo com banco gerenciado

| Item | USD/mês |
|---|---|
| Instância Lightsail 2 GB (só a API) | 12,00 |
| Lightsail Managed Database 1 GB (PostgreSQL, backup automático) | 15,00 |
| Object Storage + snapshots | 5,00 |
| **Total** | **US$ 32 ≈ R$ 198 / mês** |

Vale a pena se ninguém na equipe quiser ser responsável por backup e restauração do banco na mão.

### Comparativo com EC2 puro

| | USD/mês |
|---|---|
| EC2 `t4g.small` (US$ 0,0268/h) | 19,56 |
| EBS gp3 50 GB (US$ 0,152/GB) | 7,60 |
| IPv4 público (US$ 0,005/h) | 3,65 |
| Snapshots EBS | 3,00 |
| S3 100 GB | 4,00 |
| Transferência de saída (US$ 0,15/GB acima de 100 GB) | 5,00 |
| **Total** | **US$ 43 ≈ R$ 266 / mês** |

Ou seja: **EC2 sai mais caro que Lightsail** neste porte, com mais trabalho de configuração. Só compensa quando for preciso crescer para além do que os pacotes Lightsail oferecem.

### O que se perde em relação ao Cenário A

| | Mínimo (Lightsail) | Cenário A |
|---|---|---|
| Custo mensal | R$ 105 – 185 | R$ 1.200 |
| Disponibilidade | 1 máquina — manutenção ou falha = app fora do ar | 2 containers em zonas distintas |
| Escalabilidade | manual (trocar o pacote e reiniciar, ~5 min de parada) | automática (auto scaling) |
| Backup | snapshot diário — até **24h de dados perdidos** no pior caso | snapshot + point-in-time recovery (~5 min) |
| Proteção de borda | firewall do Lightsail apenas | AWS WAF (OWASP, rate limiting, bot control) |
| Banco de dados | no mesmo servidor da API | instância isolada em subnet privada |

### A segurança ainda é aceitável no mínimo?

Sim, desde que essas seis coisas sejam feitas — nenhuma delas custa dinheiro:

1. **PostgreSQL escutando apenas em `localhost`**, nunca exposto à internet.
2. **Firewall do Lightsail** liberando só as portas 80, 443 e SSH restrito ao IP do administrador (ou acesso somente por chave, com senha desabilitada).
3. **HTTPS obrigatório** com Let's Encrypt e renovação automática.
4. **Segredos em variáveis de ambiente** com permissão de arquivo restrita — nunca versionados no Git.
5. **Atualizações de segurança automáticas** (`unattended-upgrades`) e `fail2ban` no SSH.
6. **Snapshot diário automático com retenção de 7 dias** e um teste de restauração feito antes do lançamento — backup nunca testado não é backup.

Os discos do Lightsail já são criptografados em repouso, o que atende ao requisito de proteção de dados pessoais da LGPD.

### Quando sair do mínimo

Migre para o Cenário A quando qualquer um destes acontecer:
- A base passar de ~1.500 usuários ativos ou os picos passarem de ~300 simultâneos.
- O app se tornar o canal principal de dízimos e ofertas (indisponibilidade passa a ter custo financeiro direto).
- A igreja precisar de janela de manutenção sem derrubar o app.

A migração Lightsail → ECS/RDS é direta se a API for containerizada em Docker desde o primeiro dia. **Vale exigir isso do desenvolvimento mesmo começando pelo mínimo** — custa zero agora e evita refazer tudo depois.

### Resumo do cenário mínimo

| | Mensal | Anual |
|---|---|---|
| Hospedagem Lightsail 4 GB | R$ 185 | R$ 2.230 |
| Apple Developer Program | R$ 44 | R$ 528 |
| Domínio `.com.br` | R$ 3 | R$ 40 |
| Google Play (único, só no ano 1) | — | R$ 133 |
| OTP por e-mail (em vez de SMS) | R$ 0 | R$ 0 |
| EAS Build (plano gratuito) | R$ 0 | R$ 0 |
| **Total** | **R$ 232** | **R$ 2.931 (ano 1)** |

Tirando o desenvolvimento do backend, **manter o app no ar custa cerca de R$ 232 por mês.**

---

## Fontes

- [AWS Price List API — sa-east-1 (RDS, ECS/Fargate, ELB, S3, EC2, VPC), atualizada em 17/09/2026](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/index.json)
- [Amazon Cognito — Pricing](https://aws.amazon.com/cognito/pricing/)
- [Amazon Lightsail — Pricing](https://aws.amazon.com/lightsail/pricing/)
- [Lightsail instance bundles — AWS Docs](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-bundles.html)
- [AWS Free Tier agora oferece US$ 200 em créditos e plano gratuito de 6 meses (15/07/2025)](https://aws.amazon.com/about-aws/whats-new/2025/07/aws-free-tier-credits-month-free-plan/)
- [AWS Fargate Pricing](https://aws.amazon.com/fargate/pricing/)
- [Apple Developer Program](https://developer.apple.com/programs/)
- [Google Play Console — Get started](https://support.google.com/googleplay/android-developer/answer/6112435)
- [Expo — Subscriptions, plans and add-ons](https://docs.expo.dev/billing/plans/)
- [Expo — Usage-based pricing](https://docs.expo.dev/billing/usage-based-pricing/)
- [Dólar Hoje — cotação PTAX setembro/2026](https://www.numerando.com.br/dolar-hoje)
- [Taxa do Pix para empresas em 2026 — Efí](https://sejaefi.com.br/blog/qual-custo-do-pix)
- [Comparativo de gateways de pagamento no Brasil 2026 — Mind Group](https://mindconsulting.com.br/2026/07/gateways-pagamento-online-brasil-comparativo-2026/)
