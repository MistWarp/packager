import {approveSize, checkProjectSize, openAnySize, setSizeQuestion} from '@packager/../modules/project-file/size-limits.ts';
import {_} from '../locales';

setSizeQuestion(async () => confirm(_.translate('start.large')));

export {approveSize, checkProjectSize, openAnySize};
