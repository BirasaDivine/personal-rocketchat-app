import {
    IAppAccessors,
    IConfigurationExtend,
    IHttp,
    ILogger,
    IModify,
    IPersistence,
    IRead,
} from '@rocket.chat/apps-engine/definition/accessors';
import { App } from '@rocket.chat/apps-engine/definition/App';
import { IAppInfo } from '@rocket.chat/apps-engine/definition/metadata';
import { IMessage, IPostMessageSent } from '@rocket.chat/apps-engine/definition/messages';
import { ISlashCommand, SlashCommandContext } from '@rocket.chat/apps-engine/definition/slashcommands';

class BirasaDivineCommand implements ISlashCommand {
    public command = 'birasadivine';
    public i18nDescription = 'my descriptin';
    public i18nParamsExample = 'my_params';
    public providesPreview = false;

    constructor(private app: BirasaDivineAppApp) { }

    async executor(context: SlashCommandContext, read: IRead, modify: IModify, http: IHttp, persis: IPersistence): Promise<void> {
        const [argument] = context.getArguments();
        const sender = context.getSender();
        const room = context.getRoom();

        if (!argument) {
            await this.reply(modify, room, sender, 'use /birasadivine on or off');
            return;
        }

        if (argument === 'on') {
            this.app.setListenerActive(true);
            await this.reply(modify, room, sender, 'listening');
        } else if (argument === 'off') {
            this.app.setListenerActive(false);
            await this.reply(modify, room, sender, 'not listening');
        }
    }

    private async reply(modify: IModify, room: any, sender: any, text: string): Promise<void> {
        const message = modify.getNotifier().getMessageBuilder()
            .setRoom(room)
            .setText(text)
            .getMessage();
        await modify.getNotifier().notifyUser(sender, message);
    }
}

export class BirasaDivineAppApp extends App implements IPostMessageSent {
    private listenerActive = false;

    constructor(info: IAppInfo, logger: ILogger, accessors: IAppAccessors) {
        super(info, logger, accessors);
    }

    async extendConfiguration(configuration: IConfigurationExtend): Promise<void> {
        await configuration.slashCommands.provideSlashCommand(new BirasaDivineCommand(this));
    }

    setListenerActive(val: boolean): void {
        this.listenerActive = val;
    }

    isListenerActive(): boolean {
        return this.listenerActive;
    }

    async executePostMessageSent(message: IMessage, read: IRead, http: IHttp, persistence: IPersistence, modify: IModify): Promise<void> {
        if (!this.listenerActive) return;

        const text = message.text || '';
        if (!text.includes('@BirasaDivine') && !text.includes('@divine')) return;

        const sender = message.sender;
        const room = message.room;

        const notify = modify.getNotifier().getMessageBuilder()
            .setRoom(room)
            .setText(`hey @${sender.username}, thanks for the mention!`)
            .getMessage();

        await modify.getNotifier().notifyUser(sender, notify);
    }
}