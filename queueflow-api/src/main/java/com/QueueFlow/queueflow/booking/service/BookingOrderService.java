package com.QueueFlow.queueflow.booking.service;

import com.QueueFlow.queueflow.auth.security.LoginUser;
import com.QueueFlow.queueflow.booking.dto.BookingCancelRequest;
import com.QueueFlow.queueflow.booking.dto.BookingCreateRequest;
import com.QueueFlow.queueflow.booking.vo.BookingOrderVO;

import java.util.List;

public interface BookingOrderService {

    BookingOrderVO create(BookingCreateRequest request, LoginUser loginUser);

    void cancel(Long bookingId, BookingCancelRequest request, LoginUser loginUser);

    BookingOrderVO getDetail(Long bookingId, LoginUser loginUser);

    List<BookingOrderVO> listMine(String status, LoginUser loginUser);
}
