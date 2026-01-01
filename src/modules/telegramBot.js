const { Telegraf } = require('telegraf');
const config = require('../config/config');

class TelegramBot {
    constructor(database, browserAutomation) {
        this.bot = new Telegraf(config.TELEGRAM_BOT_TOKEN);
        this.database = database;
        this.browserAutomation = browserAutomation;
        this.userSessions = new Map();
        this.activeReports = new Map();
        
        this.setupCommands();
        this.setupHandlers();
    }

    setupCommands() {
        this.bot.start((ctx) => this.handleStart(ctx));
        this.bot.help((ctx) => this.handleHelp(ctx));
        this.bot.command('stats', (ctx) => this.handleStats(ctx));
        this.bot.command('logs', (ctx) => this.handleLogs(ctx));
        this.bot.command('cancel', (ctx) => this.handleCancel(ctx));
        this.bot.command('reset', (ctx) => this.handleReset(ctx));
    }

    setupHandlers() {
        this.bot.on('callback_query', (ctx) => this.handleCallbackQuery(ctx));
        this.bot.on('text', (ctx) => this.handleText(ctx));
    }

    async handleStart(ctx) {
        const welcomeMessage = `
🤖 *Selamat Datang di Facebook Mass Report Bot!*

Bot ini akan membantu Anda melakukan report postingan Facebook secara massal menggunakan banyak akun secara otomatis.

*Fitur Utama:*
📱 Kontrol penuh melalui Telegram
🔄 Multi-akun dengan proxy berbeda
👤 Human simulation agar tidak terdeteksi
📊 Statistik dan logging lengkap
🎯 Report berbagai kategori

*Cara Penggunaan:*
1. Tambah akun dengan format: Proxy|UserAgent|Cookie
2. Pilih URL postingan Facebook yang ingin direport
3. Pilih kategori report
4. Biarkan bot bekerja secara otomatis

*Perintah:*
/start - Memulai bot
/help - Bantuan
/stats - Statistik report
/logs - Log aktivitas
/cancel - Batalkan operasi

*Gunakan tombol menu di bawah untuk memulai!* 🚀
        `.trim();

        await this.sendMainMenu(ctx, welcomeMessage);
    }

    async handleHelp(ctx) {
        const helpMessage = `
📚 *Panduan Penggunaan*

*📝 Format Tambah Akun:*
\`Proxy|UserAgent|Cookie\`

Contoh:
\`192.168.1.1:8080|Mozilla/5.0...|datr=...;c_user=...\`

*⚙️ Detail Format:*
- Proxy (opsional): Format \`IP:PORT\` atau \`user:pass@IP:PORT\`
- UserAgent (opsional): Browser user agent string
- Cookie (wajib): Cookie lengkap dari Facebook

*📋 Kategori Report:*
- Hoax
- Penipuan
- Spam
- Kekerasan
- Pelecehan
- Berita Palsu
- Scam
- Ujaran Kebencian

*🔄 Alur Kerja:*
1. Tambah akun-akun Anda
2. Masukkan URL postingan
3. Pilih kategori report
4. Bot akan otomatis report dengan semua akun
5. Setiap akun akan memberikan update progress

*⚠️ Tips:*
- Gunakan proxy yang berbeda untuk setiap akun
- Pastikan cookie masih valid
- Jangan spam berlebihan
- Aktifkan human simulation untuk keamanan
        `.trim();

        await ctx.replyWithMarkdown(helpMessage);
    }

    async handleStats(ctx) {
        try {
            const stats = await this.database.formatStats();
            await ctx.replyWithMarkdown(stats);
        } catch (error) {
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async handleLogs(ctx) {
        try {
            const logs = await this.database.getLogs(50);
            
            if (logs.length === 0) {
                await ctx.reply('📋 *Belum ada log aktivitas*');
                return;
            }

            let message = `📋 *LOG AKTIVITAS (50 terakhir)*\n\n`;
            
            logs.forEach((log, index) => {
                const emoji = log.type === 'success' ? '✅' : log.type === 'error' ? '❌' : 'ℹ️';
                const time = new Date(log.timestamp).toLocaleTimeString('id-ID');
                const accountShort = log.account ? log.account.substring(0, 8) + '...' : 'N/A';
                
                message += `${index + 1}. ${emoji} *${time}*\n`;
                message += `   👤 ${accountShort}\n`;
                message += `   📝 ${log.message}\n\n`;
            });

            await ctx.replyWithMarkdown(message);
        } catch (error) {
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async handleCancel(ctx) {
        const userId = ctx.from.id;
        
        if (this.activeReports.has(userId)) {
            this.activeReports.delete(userId);
            this.userSessions.delete(userId);
            await ctx.reply('✅ Operasi dibatalkan!');
        } else {
            await ctx.reply('ℹ️ Tidak ada operasi aktif untuk dibatalkan.');
        }
    }

    async handleReset(ctx) {
        const userId = ctx.from.id;
        this.userSessions.delete(userId);
        await this.sendMainMenu(ctx, '✅ Sesi direset. Silakan mulai kembali!');
    }

    async sendMainMenu(ctx, message = 'Pilih menu di bawah:') {
        const keyboard = {
            inline_keyboard: [
                [
                    { text: '➕ Tambah Akun', callback_data: 'add_account' },
                    { text: '📋 List Akun', callback_data: 'list_accounts' }
                ],
                [
                    { text: '🚀 Eksekusi Report', callback_data: 'execute_report' },
                    { text: '🗑️ Hapus Akun', callback_data: 'delete_account' }
                ],
                [
                    { text: '📊 Statistik', callback_data: 'stats' },
                    { text: '📝 Logs', callback_data: 'logs' }
                ],
                [
                    { text: '⚙️ Settings', callback_data: 'settings' },
                    { text: 'ℹ️ Bantuan', callback_data: 'help' }
                ]
            ]
        };

        await ctx.replyWithMarkdown(message, keyboard);
    }

    async handleCallbackQuery(ctx) {
        const callbackData = ctx.callbackQuery.data;
        const userId = ctx.from.id;

        try {
            await ctx.answerCbQuery();

            switch (callbackData) {
                case 'add_account':
                    await this.handleAddAccount(ctx);
                    break;
                case 'list_accounts':
                    await this.handleListAccounts(ctx);
                    break;
                case 'execute_report':
                    await this.handleExecuteReport(ctx);
                    break;
                case 'delete_account':
                    await this.handleDeleteAccount(ctx);
                    break;
                case 'stats':
                    await this.handleStats(ctx);
                    break;
                case 'logs':
                    await this.handleLogs(ctx);
                    break;
                case 'settings':
                    await this.handleSettings(ctx);
                    break;
                case 'help':
                    await this.handleHelp(ctx);
                    break;
                case 'cancel':
                    await this.handleCancel(ctx);
                    break;
                default:
                    if (callbackData.startsWith('delete_account_')) {
                        await this.confirmDeleteAccount(ctx, callbackData.split('_')[2]);
                    } else if (callbackData.startsWith('category_')) {
                        await this.handleCategorySelection(ctx, callbackData);
                    } else if (callbackData.startsWith('retry_account_')) {
                        await this.retryAccount(ctx, callbackData.split('_')[2]);
                    } else if (callbackData.startsWith('toggle_parallel_')) {
                        await this.toggleParallelMode(ctx);
                    }
            }
        } catch (error) {
            console.error(`❌ Error handling callback query: ${error.message}`);
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async handleAddAccount(ctx) {
        const instructions = `
📝 *Tambah Akun Baru*

Format input:
\`Proxy|UserAgent|Cookie\`

Keterangan:
• Proxy (opsional): Format \`IP:PORT\` atau \`user:pass@IP:PORT\`
• UserAgent (opsional): Browser user agent string
• Cookie (wajib): Cookie lengkap dari Facebook

Contoh 1 (dengan proxy):
\`192.168.1.1:8080|Mozilla/5.0...|datr=...;c_user=...\`

Contoh 2 (tanpa proxy):
\`||datr=...;c_user=...\`

*Catatan:* Gunakan | (pipe) sebagai pemisah

Ketik \`/cancel\` untuk membatalkan.
        `.trim();

        await ctx.replyWithMarkdown(instructions);
        this.setUserSession(ctx.from.id, { action: 'adding_account' });
    }

    async handleListAccounts(ctx) {
        try {
            const accountsList = await this.database.formatAccountsList();
            await ctx.replyWithMarkdown(accountsList);
        } catch (error) {
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async handleExecuteReport(ctx) {
        try {
            const accountsData = await this.database.getAccounts();
            const activeAccounts = accountsData.accounts.filter(acc => acc.status === 'active');

            if (activeAccounts.length === 0) {
                await ctx.reply('❌ *Tidak ada akun aktif!* Silakan tambahkan akun terlebih dahulu.');
                return;
            }

            const instructions = `
🎯 *Eksekusi Report Massal*

📊 *Status Akun:*
✅ Aktif: ${activeAccounts.length} akun
⚠️ Non-aktif: ${accountsData.accounts.length - activeAccounts.length} akun

📍 *Langkah 1/3:*
Masukkan URL postingan Facebook yang ingin direport.

Contoh URL:
\`https://www.facebook.com/username/posts/123456789\`
\`https://www.facebook.com/permalink.php?story_fbid=...\`

Ketik \`/cancel\` untuk membatalkan.
            `.trim();

            await ctx.replyWithMarkdown(instructions);
            this.setUserSession(ctx.from.id, { 
                action: 'awaiting_url',
                step: 1,
                totalAccounts: activeAccounts.length
            });
        } catch (error) {
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async handleDeleteAccount(ctx) {
        try {
            const accountsData = await this.database.getAccounts();
            
            if (accountsData.accounts.length === 0) {
                await ctx.reply('❌ *Tidak ada akun untuk dihapus!*');
                return;
            }

            let keyboard = {
                inline_keyboard: accountsData.accounts.map(acc => [
                    { 
                        text: `🗑️ ${acc.id.substring(0, 8)}... (${acc.reportsCount} reports)`, 
                        callback_data: `delete_account_${acc.id}` 
                    }
                ])
            };

            keyboard.inline_keyboard.push([
                { text: '⬅️ Kembali', callback_data: 'cancel' }
            ]);

            await ctx.replyWithMarkdown('🗑️ *Pilih akun yang ingin dihapus:*', keyboard);
        } catch (error) {
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async confirmDeleteAccount(ctx, accountId) {
        try {
            await this.database.deleteAccount(accountId);
            await ctx.replyWithMarkdown('✅ *Akun berhasil dihapus!*');
            
            setTimeout(() => {
                this.handleListAccounts(ctx);
            }, 1000);
        } catch (error) {
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async handleSettings(ctx) {
        const settingsMessage = `
⚙️ *Pengaturan Bot*

*Fitur yang tersedia:*
📊 Statistik lengkap
📝 Log aktivitas otomatis
🔄 Retry mechanism
💾 Backup otomatis
📡 Multi-proxy support
👤 Human simulation aktif

*Mode Paralel:*
${config.PARALLEL_MODE ? '✅ Aktif' : '❌ Non-aktif'}

*Status Browser:*
Headless: ${config.BROWSER.headless ? '✅' : '❌'}
Human Simulation: ✅
Stealth Mode: ✅

ℹ️ Beberapa pengaturan dapat diubah melalui environment variables.
        `.trim();

        const keyboard = {
            inline_keyboard: [
                [
                    { text: '🔄 Toggle Paralel Mode', callback_data: 'toggle_parallel_mode' }
                ],
                [
                    { text: '📊 Lihat Statistik', callback_data: 'stats' },
                    { text: '📝 Lihat Logs', callback_data: 'logs' }
                ],
                [
                    { text: '⬅️ Kembali ke Menu Utama', callback_data: 'cancel' }
                ]
            ]
        };

        await ctx.replyWithMarkdown(settingsMessage, keyboard);
    }

    async handleText(ctx) {
        const userId = ctx.from.id;
        const text = ctx.message.text;
        const session = this.getUserSession(userId);

        if (!session) {
            await this.sendMainMenu(ctx, '⚠️ Sesi tidak valid. Silakan pilih menu:');
            return;
        }

        try {
            switch (session.action) {
                case 'adding_account':
                    await this.processAddAccount(ctx, text);
                    break;
                case 'awaiting_url':
                    await this.processPostUrl(ctx, text);
                    break;
                default:
                    await this.sendMainMenu(ctx);
            }
        } catch (error) {
            console.error(`❌ Error handling text: ${error.message}`);
            await ctx.reply(`❌ Error: ${error.message}`);
            this.clearUserSession(userId);
        }
    }

    async processAddAccount(ctx, accountData) {
        try {
            const account = await this.database.addAccount(accountData);
            
            await ctx.replyWithMarkdown(`
✅ *Akun Berhasil Ditambahkan!*

🆔 ID: ${account.id.substring(0, 8)}...
📡 Proxy: ${account.proxy ? '✅' : '❌'}
🌐 UserAgent: ${account.userAgent ? '✅' : '❌'}
🍪 Cookie: ✅
📊 Status: ${account.status}

Akun siap digunakan untuk report!
            `.trim());

            this.clearUserSession(ctx.from.id);
            
            setTimeout(() => {
                this.handleListAccounts(ctx);
            }, 1000);
        } catch (error) {
            await ctx.reply(`❌ ${error.message}\n\nSilakan coba lagi atau ketik \`/cancel\` untuk membatalkan.`);
        }
    }

    async processPostUrl(ctx, url) {
        try {
            if (!url.includes('facebook.com')) {
                throw new Error('URL tidak valid! Harap masukkan URL Facebook yang benar.');
            }

            this.setUserSession(ctx.from.id, {
                ...this.getUserSession(ctx.from.id),
                action: 'awaiting_category',
                step: 2,
                postUrl: url
            });

            const categories = Object.entries(config.REPORT_CATEGORIES);
            const categoryButtons = categories.map(([key, label]) => [
                { text: label, callback_data: `category_${key}` }
            ]);

            categoryButtons.push([{ text: '⬅️ Batal', callback_data: 'cancel' }]);

            await ctx.replyWithMarkdown(`
📍 *Langkah 2/3:*
✅ URL diterima: \`${url}\`

📂 *Pilih Kategori Report:*
            `.trim(), { inline_keyboard: categoryButtons });

        } catch (error) {
            await ctx.reply(`❌ ${error.message}`);
        }
    }

    async handleCategorySelection(ctx, callbackData) {
        const categoryKey = callbackData.split('_')[1];
        const category = config.REPORT_CATEGORIES[categoryKey];
        const session = this.getUserSession(ctx.from.id);

        if (!session || !session.postUrl) {
            await ctx.reply('❌ Sesi tidak valid. Silakan mulai kembali.');
            return;
        }

        await ctx.replyWithMarkdown(`
🚀 *Langkah 3/3:*
✅ URL: ${session.postUrl}
✅ Kategori: ${category}

🎯 *Memulai Report Massal...*

Bot akan menggunakan ${session.totalAccounts} akun aktif.
Setiap akun akan memberikan update progress.

⏳ Mohon tunggu, proses ini membutuhkan beberapa waktu...
        `.trim());

        this.clearUserSession(ctx.from.id);
        
        await this.executeMassReport(ctx, session.postUrl, category);
    }

    async executeMassReport(ctx, postUrl, category) {
        const userId = ctx.from.id;
        const accountsData = await this.database.getAccounts();
        const activeAccounts = accountsData.accounts.filter(acc => acc.status === 'active');

        this.activeReports.set(userId, {
            postUrl,
            category,
            accounts: activeAccounts,
            results: [],
            startTime: Date.now()
        });

        const startMessage = await ctx.replyWithMarkdown(`
🚀 *PROSES REPORT DIMULAI*

📊 Total Akun: ${activeAccounts.length}
📍 Target: ${postUrl}
📂 Kategori: ${category}
⏰ Mulai: ${new Date().toLocaleTimeString('id-ID')}

━━━━━━━━━━━━━━━━━━━━━━
        `.trim());

        let completed = 0;
        let success = 0;
        let failed = 0;

        for (const account of activeAccounts) {
            if (!this.activeReports.has(userId)) {
                await ctx.reply('⚠️ Operasi dibatalkan oleh pengguna.');
                return;
            }

            try {
                const updateMessage = `
🔄 *PROSES BERJALAN...*

✅ Selesai: ${completed}/${activeAccounts.length}
✅ Berhasil: ${success}
❌ Gagal: ${failed}

👤 Akun saat ini: ${account.id.substring(0, 8)}...
                `.trim();

                await this.bot.telegram.editMessageText(
                    ctx.chat.id,
                    startMessage.message_id,
                    undefined,
                    updateMessage,
                    { parse_mode: 'Markdown' }
                ).catch(() => {});

                const result = await this.browserAutomation.reportFacebookPost(account, postUrl, category);
                
                this.activeReports.get(userId).results.push(result);
                
                await ctx.replyWithMarkdown(`
${result.success ? '✅' : '❌'} *Report Selesai*

👤 Akun: ${account.id.substring(0, 8)}...
📍 URL: ${postUrl}
📂 Kategori: ${category}
⏱️ Durasi: ${result.duration}s
📊 Status: ${result.message}
                `.trim());

                if (result.success) {
                    success++;
                } else {
                    failed++;
                }
                completed++;

            } catch (error) {
                failed++;
                completed++;
                
                await ctx.replyWithMarkdown(`
❌ *Report Gagal*

👤 Akun: ${account.id.substring(0, 8)}...
❌ Error: ${error.message}
                `.trim());
            }
        }

        const duration = ((Date.now() - this.activeReports.get(userId).startTime) / 1000).toFixed(2);
        const successRate = ((success / activeAccounts.length) * 100).toFixed(2);

        const finalMessage = `
🏁 *PROSES REPORT SELESAI*

━━━━━━━━━━━━━━━━━━━━━━
📊 *Ringkasan:*
✅ Berhasil: ${success}/${activeAccounts.length}
❌ Gagal: ${failed}/${activeAccounts.length}
📊 Success Rate: ${successRate}%
⏱️ Total Durasi: ${duration}s

📍 Target: ${postUrl}
📂 Kategori: ${category}
⏰ Selesai: ${new Date().toLocaleTimeString('id-ID')}
━━━━━━━━━━━━━━━━━━━━━━

✨ Gunakan /stats untuk melihat statistik lengkap!
        `.trim();

        await ctx.replyWithMarkdown(finalMessage);
        this.activeReports.delete(userId);
    }

    async retryAccount(ctx, accountId) {
        try {
            const account = await this.database.getAccountById(accountId);
            if (!account) {
                await ctx.reply('❌ Akun tidak ditemukan!');
                return;
            }

            const reportSession = this.activeReports.get(ctx.from.id);
            if (!reportSession) {
                await ctx.reply('❌ Tidak ada sesi report aktif!');
                return;
            }

            await ctx.replyWithMarkdown(`
🔄 *Mencoba Ulang Report...*

👤 Akun: ${accountId.substring(0, 8)}...
📍 URL: ${reportSession.postUrl}
📂 Kategori: ${reportSession.category}
            `.trim());

            const result = await this.browserAutomation.reportFacebookPost(
                account,
                reportSession.postUrl,
                reportSession.category
            );

            await ctx.replyWithMarkdown(`
${result.success ? '✅' : '❌'} *Retry Selesai*

👤 Akun: ${accountId.substring(0, 8)}...
📊 Status: ${result.message}
            `.trim());

        } catch (error) {
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async toggleParallelMode(ctx) {
        config.PARALLEL_MODE = !config.PARALLEL_MODE;
        const status = config.PARALLEL_MODE ? '✅ Aktif' : '❌ Non-aktif';
        await ctx.replyWithMarkdown(`🔄 *Mode Paralel: ${status}*`);
        setTimeout(() => this.handleSettings(ctx), 1000);
    }

    setUserSession(userId, sessionData) {
        this.userSessions.set(userId, sessionData);
    }

    getUserSession(userId) {
        return this.userSessions.get(userId);
    }

    clearUserSession(userId) {
        this.userSessions.delete(userId);
    }

    async sendLogToTelegram(message) {
        if (config.ADMIN_ID) {
            try {
                await this.bot.telegram.sendMessage(config.ADMIN_ID, message, { parse_mode: 'Markdown' });
            } catch (error) {
                console.error(`❌ Error sending log to admin: ${error.message}`);
            }
        }
    }

    start() {
        console.log('🤖 Starting Telegram Bot...');
        this.bot.launch();
        console.log('✅ Telegram Bot started successfully!');
    }

    stop() {
        console.log('🛑 Stopping Telegram Bot...');
        this.bot.stop();
        console.log('✅ Telegram Bot stopped!');
    }
}

module.exports = TelegramBot;