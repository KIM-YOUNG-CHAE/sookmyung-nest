import { BadRequestException } from "@nestjs/common";

export default class BoardException extends BadRequestException {
  constructor(message: string) {
    super(message);
  }
}