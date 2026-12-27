import {CannotAccessProjectError, HTTPError, UnknownNetworkError, UserError} from '@packager/common/errors';
import request from '@packager/common/request';
import {_} from '../locales';

const getProjectMetadata = async (id) => {
  try {
    const {title, token} = await request({
      url: `https://relay.mistwarp.org/v1/scratch/${id}`,
      type: 'json'
    });
    return {title, token};
  } catch (e) {
    if (e instanceof HTTPError && e.status === 404) {
      throw new CannotAccessProjectError(`Cannot access project ${id}`);
    }
    if (e instanceof HTTPError && e.status === 400) {
      throw new UserError(_.translate('select.invalidId'));
    }
    if (e instanceof HTTPError || e instanceof UnknownNetworkError) {
      throw new UserError(_.translate(e.status === 429 ? 'select.importBusy' : 'select.importUnavailable'));
    }
    throw e;
  }
};

export default getProjectMetadata;
