import {approveSize, checkProjectSize, openAnySize, setSizeQuestion} from '@packager/../modules/project-file/size-limits.ts';
import {checkEntrySizes} from '@packager/../modules/project-file/archive.ts';
import {_} from '../locales';

setSizeQuestion(async () => confirm(_.translate('start.large')));

export {approveSize, checkEntrySizes, checkProjectSize, openAnySize};
