package com.cubetech.events.event;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/events")
public class PublicEventController {
    private final EventService eventService;

    public PublicEventController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping
    public List<EventView> list() {
        return eventService.listPublic();
    }

    @GetMapping("/{id}")
    public EventView get(@PathVariable Long id) {
        return eventService.getPublic(id);
    }
}
