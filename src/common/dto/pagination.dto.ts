export class PaginatedResult<T = any> {
    data: T;
    pagination: {
        page: number;
        perPage: number;
        totalPages: number;
        totalCount: number;
    }

    constructor(data: T, page: number, perPage: number, totalPages: number, totalCount: number){
        this.data = data
        this.pagination = {
            page: page,
            perPage: perPage,
            totalPages: totalPages,
            totalCount: totalCount
        }
    }
}