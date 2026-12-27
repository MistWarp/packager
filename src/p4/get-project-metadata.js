import {CannotAccessProjectError, HTTPError, UserError} from '@packager/common/errors';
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
    if (e instanceof HTTPError) {
      if (e.status === 404) {
        throw new CannotAccessProjectError(`Cannot access project ${id}`);
      }
      throw new UserError(_.translate(e.status === 429 ? 'select.importBusy' : 'select.importUnavailable'));
    }
    throw e;
  }
};

export default getProjectMetadata;
